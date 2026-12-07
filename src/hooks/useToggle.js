import { useState } from "react";

export default function useToggle() {
  const [isOpen, setIsopen] = useState(false);
  function toggle() {
    setIsopen((prev) => !prev);
  }
  return {
    isOpen,
    setIsopen,
    toggle,
  };

}
