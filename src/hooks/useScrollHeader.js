import { useState } from "react";
import { useMotionValueEvent, useScroll } from "motion/react";

const useScrollHeader = () => {
  const { scrollY } = useScroll();
  const [hidden, setHidden] = useState(false);

  useMotionValueEvent(scrollY, "change", (current) => {
    const previous = scrollY.getPrevious() ?? 0;
    if (current > previous && current > 150) {
      setHidden(true);
      return;
    }

    setHidden(false);
  });

  return hidden;
};

export default useScrollHeader;
