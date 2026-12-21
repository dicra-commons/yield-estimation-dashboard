import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from '@/components/ui/dialog';
import { X } from 'lucide-react';

interface NavDialogProps {
  triggerLabel: string;
  title: string;
  content: React.ReactNode;
}

const NavDialog: React.FC<NavDialogProps> = ({
  triggerLabel,
  title,
  content,
}) => {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <button className="hover:text-[#C47B55] cursor-pointer transition-colors">{triggerLabel}</button>
      </DialogTrigger>

      <DialogContent className="!w-[90vw] !max-w-none !h-[90vh] rounded-xl p-0 flex flex-col dark:bg-[#202228] dark:border-border">
        <DialogHeader className="border-b dark:border-border px-6 py-4 bg-white dark:bg-[#202228] sticky top-0 z-10 flex flex-row items-center justify-between rounded-lg">
          <DialogTitle className="text-2xl font-bold">{title}</DialogTitle>

          <DialogClose asChild>
            <button
              className="p-1 rounded-full hover:bg-gray-100 dark:hover:bg-accent"
              aria-label="Close dialog"
            >
              <X size={24} />
            </button>
          </DialogClose>
        </DialogHeader>

        {/* Scrollable content */}
        <div className="flex-1 overflow-y-auto px-6 py-4 text-justify leading-relaxed">
          {content}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default NavDialog;
