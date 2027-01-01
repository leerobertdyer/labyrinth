import { setup, assign, emit, assertEvent } from "xstate";
import { combatMachine } from "../combatMachine/combatMachine";
import { Player } from "@/components/game/combat/types";
import { AMNESIA_ON_DEATH_AMOUNT, startingPlayer } from "@/app/constants";
import { EncounterConfig } from "@/components/game/types";
import { ConversationTrigger, GameContext, GameEmit, GameEvent } from "@/machines/gameMachine/types";
import { getPlayerLevel } from "@/machines/combatMachine/utils";
import { buyItem } from "@/machines/gameMachine/utils";
import { STARTING_ROOM } from "@/components/game/Rooms/constants";

const gameSetup = setup({
  types: {
    input: {} as { player: Player },
    context: {} as GameContext,
    events: {} as GameEvent,
    emitted: {} as GameEmit,
  },
  actors: {
    combatMachine: combatMachine,
  },
  actions: {
    resetGame: assign({
      player: startingPlayer,
      memoryPiles: {},
      room: STARTING_ROOM,
    }),
    storeEncounter: assign({
      encounter: ({ event }) => {
        assertEvent(event, "ENTER_COMBAT");
        return event.encounter;
      },
      room: ({ context, event }) => {
        assertEvent(event, "ENTER_COMBAT");
        if (event.roomId) return event.roomId;
        else return context.room;
      },
    }),
  },
});

export const gameMachine = gameSetup.createMachine({
  id: "game",
  context: ({ input }) => ({
    player: input?.player,
    canDescend: false,
    currentLevel: "floorOne",
    completed: [],
    lockedDoors: ["F1_hallwayOne_south"],
    triggeredEvents: [],
    room: STARTING_ROOM,
    encounter: {} as EncounterConfig,
    conversation: {} as ConversationTrigger,
    shopListings: [
      {
        itemId: "heal-body",
        price: 10,
        stock: 2,
      },
      {
        itemId: "heal-mind",
        price: 10,
        stock: 2,
      },
    ],
  }),
  initial: "startScreen",
  states: {
    startScreen: {
      initial: "idle",
      states: {
        idle: {
          on: {
            NEW_GAME: "#game.playing",
          },
        },
        statSelection: {
          on: {
            CONFIRM_STATS: {
              target: "#game.playing",
              actions: assign({
                player: ({ event }) => {
                  return { ...event.player, unspentPoints: 0 };
                },
                room: () => "startingRoom",
              }),
            },
          },
        },
      },
    },
    playing: {
      initial: "exploring",
      on: {
        CHANGE_ROOM: {
          actions: assign({
            room: ({ event }) => event.roomId,
          }),
        },
        FLASH_SCREEN: {
          actions: emit(({ event }) => ({
            type: "FLASH_SCREEN",
            color: event.color,
            intensity: event.intensity,
          })),
        },
        PLAYER_HIT: [
          {
            guard: ({ context, event }) => context.player.health <= event.damage,
            actions: [
              assign({
                player: ({ context }) => ({
                  ...context.player,
                  health: 0,
                }),
              }),
              emit({ type: "FLASH_SCREEN", color: "RED", intensity: 3 }),
            ],
            target: ".dead",
          },
          {
            actions: [
              assign({
                player: ({ context, event }) => ({
                  ...context.player,
                  health: context.player.health - event.damage,
                }),
              }),
              emit({ type: "FLASH_SCREEN", color: "RED", intensity: 0.35 }),
            ],
          },
        ],
        PAUSE: ".paused",
        TRIGGER_FIRED: {
          actions: assign({
            triggeredEvents: ({ context, event }) => [...context.triggeredEvents, event.id],
          }),
        },
        DESCEND_LEVEL: {
          guard: ({ context, event }) => {
            console.log("Inside DESCEND_LEVEL GUARD", { context, event });
            return !context.canDescend && context.currentLevel !== event.level;
          },
          actions: [
            assign({
              canDescend: false,
              currentLevel: ({ event }) => event.level,
              room: "startingRoom",
              // TODO: award xp, runes, lore, maybe amnesia, etc...
            }),
            emit(({ event }) => ({ type: "TELEPORT_PLAYER", level: event.level, roomId: "startingRoom" })),
          ],
        },
        ADD_ENCOUNTERS: {
          actions: assign({
            completed: ({ context, event }) => [...context.completed, ...event.encounters],
          }),
        },
        REMOVE_ENCOUNTER: {
          actions: assign({
            completed: ({ context, event }) => [...context.completed.filter((e) => e !== event.encounterId)],
          }),
        },
      },
      states: {
        exploring: {
          on: {
            ENTER_COMBAT: { actions: "storeEncounter", target: "inCombat" },
            START_TALKING: {
              actions: assign({
                conversation: ({ event }) => event.conversation,
              }),
              target: "talking",
            },
          },
        },
        talking: {
          type: "parallel",
          on: {
            FINISH_TALKING: {
              actions: assign({
                conversation: {} as ConversationTrigger,
              }),
              target: "exploring",
            },
            OFFER_SHOP: {
              target: ".shopping",
            },
            ENTER_COMBAT: { actions: "storeEncounter", target: "inCombat" },
          },
          states: {
            chat: {},
            shopping: {
              initial: "closed",
              states: {
                closed: {
                  on: { OFFER_SHOP: "open" },
                },
                open: {
                  on: {
                    BUY_ITEM: {
                      guard: ({ context, event }) => buyItem(context.player, context.shopListings, event.itemId) !== null,
                      actions: assign(({ context, event }) => {
                        const result = buyItem(context.player, context.shopListings, event.itemId)!;
                        return { player: result.player, shopListings: result.items };
                      }),
                    },
                    EXIT_SHOP: {
                      target: "closed",
                    },
                  },
                },
              },
            },
          },
        },
        inCombat: {
          invoke: {
            id: "combatActor",
            src: "combatMachine",
            input: ({ context }) => ({
              player: context.player,
              encounter: context.encounter,
            }),
          },
          on: {
            LEAVE_COMBAT: {
              target: "exploring",
              actions: assign({
                player: ({ event }) => event.player,
              }),
            },
            VICTORY: [
              {
                guard: ({ context, event }) => getPlayerLevel(event.player.experience) > getPlayerLevel(context.player.experience),
                target: "levelUp",
                actions: [
                  assign({ player: ({ event }) => event.player }),
                  emit(({ context }) => ({
                    type: "BATTLE_WON",
                    encounter: context.encounter,
                  })),
                ],
              },
              {
                target: "exploring",
                actions: [
                  assign({ player: ({ event }) => event.player }),
                  emit(({ context }) => ({
                    type: "BATTLE_WON",
                    encounter: context.encounter,
                  })),
                ],
              },
            ],
            DEFEAT: {
              target: "dead",
              actions: [
                assign({
                  room: STARTING_ROOM,
                }),
                emit(({ context }) => ({
                  type: "BATTLE_LOST",
                  encounter: context.encounter,
                })),
              ],
            },
          },
        },
        levelUp: {
          on: {
            CONFIRM_STATS: {
              target: "exploring",
              actions: assign({
                player: ({ event }) => {
                  return { ...event.player, unspentPoints: 0 };
                },
              }),
            },
          },
        },
        paused: {
          on: {
            UNPAUSE: "history",
          },
        },
        history: {
          type: "history",
          history: "shallow",
        },
        dead: {
          entry: assign({
            player: ({ context }) => ({
              ...context.player,
              amnesia: context.player.amnesia + AMNESIA_ON_DEATH_AMOUNT,
            }),
          }),

          on: {
            RESPAWN: {
              target: "exploring",
              actions: assign({
                memoryPiles: ({ context, event }) => {
                  assertEvent(event, "RESPAWN");
                  return { [event.room]: context.player.currency };
                },
                player: ({ context }) => {
                  return {
                    ...context.player,
                    health: context.player.maxHealth,
                    currency: 0,
                  };
                },
                room: () => {
                  return STARTING_ROOM;
                },
              }),
            },
            GAME_OVER: {
              target: "#game.startScreen.idle",
              actions: "resetGame",
            },
          },
        },
      },
    },
  },
  actions: {},
});
