import './NavbarText.css';

const ShinyText = ({ text, speed = 4, className = '' }) => {
  return (
    <div
      className={`shiny-text ${className}`}
      style={{ animationDuration: `${speed}s` }}
    >
      {text}
    </div>
  );
};

export default ShinyText;