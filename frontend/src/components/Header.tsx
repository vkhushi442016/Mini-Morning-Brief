
interface HeaderProps {
  selectedDate: string;
  onDateChange: (date: string) => void;
}

const Header = ({ selectedDate, onDateChange }: HeaderProps) => {
  return (
    <header className="header">
      <div>
        <h1>Mini Morning Brief</h1>
        <p>Daily factual stock market overview</p>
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
