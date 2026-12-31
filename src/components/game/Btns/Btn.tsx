interface IBtn {
  onClick: () => void;
  text: string;
  theme: "DARK" | "RED";
}
export default function Btn({ onClick, text, theme }: IBtn) {
  return (
    <button
      onClick={onClick}
      className={`
        w-25 rounded-sm 
        border-2 border-white 
        p-3 cursor-pointer 
        ${theme === "DARK" 
            ? "text-amber-400 bg-black hover:bg-white hover:text-black " 
            : "bg-red-800 hover:bg-red-700 text-white hover:text-amber-400"}
        `}
    >
      {text}
    </button>
  );
}
