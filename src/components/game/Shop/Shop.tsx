import { getItem } from "@/components/game/combat/itemsCatalog";
import { useGameMachine } from "@/contexts/GameMachineContext";

export default function Shop() {
  const [state, send] = useGameMachine();
  const items = state.context.shopListings
  console.log(state.value, state.context.shopListings);

  function handlePurchase(itemId: string) {
    send({ type: "BUY_ITEM", itemId });
  }

  return (
    <div className="absolute top-5 right-5 z-100 w-160  bg-black/80 rounded-md border-white flex flex-col items-center justify-around">
      SHOP
      <div>
        {items?.map((i) => {
          const fullItem = getItem(i.itemId);
          return (
            <div key={i.itemId} className="w-full border-y-2 border-amber-500 flex justify-between ">
              <p>{fullItem.name}</p>
              <p>{i.price} memories</p>
              <p>{fullItem.description}</p>
              <button onClick={() => handlePurchase(i.itemId)}>Buy</button>
            </div>
          );
        })}
      </div>
    </div>
  );
}
