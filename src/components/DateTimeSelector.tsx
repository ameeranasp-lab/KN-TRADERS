import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { CalendarIcon, Clock } from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { preferredTimeSlots, validRequestedDate } from "@/lib/businessDetails";

interface DateTimeSelectorProps {
  date: Date | undefined;
  timeSlot: string;
  onDateChange: (date: Date | undefined) => void;
  onTimeSlotChange: (value: string) => void;
}

const timeSlots = preferredTimeSlots;

export default function DateTimeSelector({ 
  date, 
  timeSlot, 
  onDateChange, 
  onTimeSlotChange 
}: DateTimeSelectorProps) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      <div className="space-y-2">
        <Label htmlFor="requested-date">Preferred date *</Label>
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              id="requested-date"
              className={cn(
                "w-full justify-start text-left font-normal",
                !date && "text-muted-foreground"
              )}
            >
              <CalendarIcon className="mr-2 h-4 w-4" />
              {date ? format(date, "PPP") : "Pick a date"}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0" align="start">
            <Calendar
              mode="single"
              selected={date}
              onSelect={onDateChange}
              disabled={(date) => !validRequestedDate(date)}
              initialFocus
              className="p-3 pointer-events-auto"
            />
          </PopoverContent>
        </Popover>
      </div>
      <div className="space-y-2">
        <Label htmlFor="requested-time" className="flex items-center gap-2">
          <Clock className="w-4 h-4" />
          Time Slot *
        </Label>
        <Select value={timeSlot} onValueChange={onTimeSlotChange}>
          <SelectTrigger id="requested-time">
            <SelectValue placeholder="Select time slot" />
          </SelectTrigger>
          <SelectContent>
            {timeSlots.map((slot) => (
              <SelectItem key={slot} value={slot}>
                {slot}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>
    </div>
  );
}