import { Send } from "lucide-react";

export default function InvitedBox() {
  return (
    <div className="flex items-center text-[12px] space-x-2 bg-white text-black border border-gray-300 rounded-full px-2 py-1 cursor-pointer shadow-sm hover:shadow-md dark:bg-white dark:text-dark-900 dark:hover:bg- dark:hover:text-gray-100">
      <Send className="w-3 cursor-pointer h-3 text-black" />
      <span>Invited</span>
    </div>
  );
}
