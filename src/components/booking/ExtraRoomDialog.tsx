import React, { useState, useEffect } from 'react';
import { BedDouble, Minus, Plus, X } from 'lucide-react';
import { requiredRooms } from '@/lib/guestPricing';

interface ExtraRoomDialogProps {
  guests: number | null;
  capacity: number;
  totalRooms: number;
  onClose: () => void;
  onConfirm: (guests: number, rooms: number) => void;
}

export const ExtraRoomDialog: React.FC<ExtraRoomDialogProps> = ({
  guests,
  capacity,
  totalRooms,
  onClose,
  onConfirm,
}) => {
  const [rooms, setRooms] = useState(1);

  useEffect(() => {
    if (guests !== null) {
      setRooms(Math.min(totalRooms, requiredRooms(guests, capacity)));
    }
  }, [guests, capacity, totalRooms]);

  if (guests === null) return null;

  const minRooms = requiredRooms(guests, capacity);
  const maxGuestsWithTotalRooms = (capacity + 1) * totalRooms;
  const cannotFit = guests > maxGuestsWithTotalRooms;

  return (
    <div
      className="fixed inset-0 z-[80] flex items-end justify-center bg-black/50 backdrop-blur-xs md:items-center md:p-4"
      onClick={onClose}
    >
      <div
        className="animate-sheet-up w-full max-w-md rounded-t-3xl bg-[#FCFBF8] p-6 pb-8 shadow-2xl md:rounded-3xl dark:bg-[#13241E]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mb-4 h-1.5 w-10 rounded-full bg-[#D8D0C2] md:hidden dark:bg-[#2C463B]" />
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#F4F0E8] text-[#D4653E] dark:bg-[#1D352C]">
              <BedDouble className="h-5 w-5" />
            </div>
            <div>
              <h3 className="font-serif text-xl font-semibold text-[#172722] dark:text-[#F4EFE6]">
                Extra Room Needed
              </h3>
              <p className="text-xs text-[#5B6963] dark:text-[#9DB0A8]">
                {guests} guests · {capacity} base + 1 extra bed per room
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[#F4F0E8] text-[#172722] dark:bg-[#1D352C] dark:text-[#F4EFE6]"
            aria-label="Close"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-[#394842] dark:text-[#CBD5D0]">
          {cannotFit
            ? `This room type has ${totalRooms} room(s) available, holding up to ${maxGuestsWithTotalRooms} guests including extra beds.`
            : `To comfortably host ${guests} guests, we recommend at least ${minRooms} room(s).`}
        </p>

        {!cannotFit && (
          <div className="mt-5 flex items-center justify-between rounded-2xl border border-[#E5DFD4] bg-white px-4 py-3 dark:border-[#243B32] dark:bg-[#172B24]">
            <span className="text-sm font-medium text-[#172722] dark:text-[#F4EFE6]">Rooms</span>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setRooms((r) => Math.max(minRooms, r - 1))}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E5DFD4] text-[#172722] disabled:opacity-40 dark:border-[#2E493E] dark:text-[#F4EFE6]"
                disabled={rooms <= minRooms}
                aria-label="Decrease rooms"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-6 text-center text-base font-semibold tabular-nums text-[#172722] dark:text-[#F4EFE6]">
                {rooms}
              </span>
              <button
                type="button"
                onClick={() => setRooms((r) => Math.min(totalRooms, r + 1))}
                className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E5DFD4] text-[#172722] disabled:opacity-40 dark:border-[#2E493E] dark:text-[#F4EFE6]"
                disabled={rooms >= totalRooms}
                aria-label="Increase rooms"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>
        )}

        <div className="mt-6 flex gap-3">
          <button
            type="button"
            onClick={onClose}
            className="h-12 flex-1 rounded-xl border border-[#E5DFD4] text-sm font-semibold text-[#172722] dark:border-[#2E493E] dark:text-[#F4EFE6]"
          >
            Cancel
          </button>
          {!cannotFit && (
            <button
              type="button"
              onClick={() => onConfirm(guests, rooms)}
              className="h-12 flex-1 rounded-xl bg-[#D4653E] text-sm font-semibold text-white hover:bg-[#B9512D]"
            >
              Confirm {rooms} {rooms === 1 ? 'Room' : 'Rooms'}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
