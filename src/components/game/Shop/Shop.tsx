import { getItem } from "@/components/game/combat/itemsCatalog";
import { ShopListing } from "@/components/game/combat/types";
import { useGameMachine } from "@/contexts/GameMachineContext";

interface IShop {
  shopItems: ShopListing[];
}
export default function Shop({ shopItems }: IShop) {
  const [, send] = useGameMachine();

  function handlePurchase(itemId: string) {
    send({ type: "BUY_ITEM", itemId });
  }

  function leaveShop() {
    send({ type: "EXIT_SHOP" });
  }

  return (
    <div className="min-w-160 h-32 overflow-y-scroll bg-black/80 rounded-md border-white flex flex-col items-center justify-around">
      SHOP
      <div>
        {shopItems?.map((i) => {
          const fullItem = getItem(i.itemId);
          return (
            <div key={i.itemId} className="w-full border-y-2 border-amber-500 flex justify-between items-center p-2">
              <p>{fullItem.name}</p>
              <p>{i.price} memories</p>
              <p>{fullItem.description}</p>
              <button className="border-2 border-white cursor-pointer bg-white text-black p-2 mx-2" onClick={() => handlePurchase(i.itemId)}>
                Buy
              </button>
            </div>
          );
        })}
      </div>
      <button className=" rounded-md my-2 cursor-pointer bg-red-400 text-black p-2 mx-auto" onClick={() => leaveShop()}>
        Exit
      </button>
    </div>
  );
}
