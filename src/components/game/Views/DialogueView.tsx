import Btn from "@/components/game/Btns/Btn";
import { generateEnemy, ShopKeeperOne } from "@/components/game/combat/registry/enemies";
import Shop from "@/components/game/Shop/Shop";
import { useGameMachine } from "@/contexts/GameMachineContext";
import { sendPrompt } from "@/lib/Anthropic/client";
import { ConversationTrigger } from "@/machines/gameMachine/types";
import { useEffect, useState } from "react";

export default function DialogueView({ conversation }: { conversation: ConversationTrigger }) {
  const [state, send] = useGameMachine();

  const [npcDialogue, setNpcDialogue] = useState<string | null>(null);
  const [playerDialogue, setPlayerDialogue] = useState("");
  const [showDialogue, setShowDialogue] = useState(false);
  const [loading, setLoading] = useState(false);
  const [canShowShop, setCanShowShop] = useState(false);

  const [history, setHistory] = useState<{ role: "user" | "assistant"; content: string }[]>([{ role: "user", content: conversation.prompt }]);
  const { shopItems } = conversation;

  const initialMessage = {
    role: "user" as const,
    content: conversation.prompt,
  };

  async function initiateDialogue() {
    setShowDialogue(true);
    try {
      const resp = await sendPrompt([initialMessage], conversation.systemPrompt);
      const dialogue = resp.reply.text;

      setNpcDialogue(dialogue);
      setHistory([initialMessage, { role: "assistant" as const, content: dialogue }]);
    } catch (error) {
      console.error("Failed to fetch initial dialogue:", error);
      setShowDialogue(false);
    } finally {
      setLoading(false);
    }
  }

  function initiateCombat() {
    if (conversation.encounter) send({ type: "ENTER_COMBAT", encounter: conversation.encounter });
  }

  function handleLeaveConversation() {
    setHistory([]);
    send({ type: "FINISH_TALKING" });
  }

  function handleOpenShop() {
    send({ type: "OFFER_SHOP" });
    setCanShowShop(true);
  }

  async function handleResponse() {
    if (loading) return;
    setLoading(true);
    const nextHistory = [...history, { role: "user" as const, content: playerDialogue }];
    setHistory(nextHistory);
    setPlayerDialogue("");
    const resp = await sendPrompt(nextHistory, conversation.systemPrompt);
    const dialogue = resp.reply.text;
    setNpcDialogue(dialogue);
    if (dialogue) {
      setHistory([...history, { role: "assistant" as const, content: npcDialogue! }]);
    }
    const calledTools = resp.reply.calledTools;
    if (calledTools.length > 0) {
      if (calledTools.includes("vanish")) {
        // send({ type: "VANISH_NPC", npcId: conversation.npcId })  //TODO: make npc disappear:
        handleLeaveConversation();
      }
      if (calledTools.includes("offer_shop")) {
        handleOpenShop();
      }
    }
    setLoading(false);
  }

  // TODO: make the npc prompt change when inside the shop so it knows to check inventory against it's response
  const shopOpen = state.matches({ playing: { talking: { shopping: "open" } } });
  return (
    <div id="mainWindow" className={`absolute inset-0 z-1000 bg-black/05 flex flex-col items-center justify-around`}>
      {shopOpen && shopItems ? <Shop shopItems={shopItems} /> : <div className="w-full h-32"></div>}
      <div id="chatbox" className="bg-black/80 text-amber-200 w-180 aspect-ratio-2/1 flex flex-col items-center justify-center p-8 mb-20 rounded-sm">
        {!showDialogue && <p className="text-gray-400 italic max-w-120 whitespace-prewrap">{conversation.narration}</p>}
        {showDialogue ? (
          <>
            {npcDialogue && (
              <div className="overflow-y-scroll">
                <p className="text-amber-200">{npcDialogue}</p>
              </div>
            )}

            <div id="controls" className="w-full flex flex-col justify-center items-center  text-black">
              <input
                id="playerConversationInput"
                autoComplete="off"
                type="text"
                placeholder="your response..."
                className="w-full bg-white rounded-xs mt-2 px-2"
                value={playerDialogue}
                onChange={(e) => setPlayerDialogue(e.target.value)}
              />
              <div className="flex items-center justify-center gap-4 mt-4">
                <Btn theme="DARK" text="Leave" onClick={() => handleLeaveConversation()} />
                {canShowShop && !shopOpen && <Btn theme="DARK" text="Shop" onClick={() => handleOpenShop()} />}
                <Btn theme="DARK" text="Respond" onClick={handleResponse} />
                <Btn theme="RED" text="Fight!" onClick={() => initiateCombat()} />
              </div>
            </div>
          </>
        ) : (
          <div className="flex items-center justify-center gap-4 mt-4">
            <Btn theme="DARK" text="Leave" onClick={() => handleLeaveConversation()} />
            <Btn theme="DARK" text="Talk" onClick={() => initiateDialogue()} />
            <Btn theme="RED" text="Fight!" onClick={() => initiateCombat()} />
          </div>
        )}
      </div>
    </div>
  );
}
