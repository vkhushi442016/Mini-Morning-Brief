
import { ChartNoAxesCombined } from "lucide-react";

interface HeaderProps {
  selectedDate: string;
  onDateChange: (date: string) => void;
}

const Header = ({ selectedDate, onDateChange }: HeaderProps) => {
  return (
    <header className="header">
      <div className="brand">
        <span className="brand-mark"><ChartNoAxesCombined size={22} strokeWidth={2.2} /></span>
        <div>
        <h1>Mini Morning Brief</h1>
        <p>Your market, at a glance</p>
        </div>
      </div>

      <div className="date-selector">
        <label htmlFor="brief-date">Trading Date</label>
        <input
          id="brief-date"
          type="date"
          value={selectedDate}
          onChange={(event) => onDateChange(event.target.value)}
        />
      </div>
    </header>
  );
};

export default Header;
