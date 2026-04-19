import { useEffect, useMemo, useState } from "react";
import Alert from "./Alert";

function getAnchorStyle(anchor, margin) {
  const style = { position: "fixed", zIndex: 50 };
  const [vertical, horizontal] = anchor.split("-");

  if (vertical === "top") {
    style.top = margin;
  } else if (vertical === "bottom") {
    style.bottom = margin;
  }

  if (horizontal === "left") {
    style.left = margin;
  } else if (horizontal === "right") {
    style.right = margin;
  } else if (horizontal === "center") {
    style.left = "50%";
    style.transform = "translateX(-50%)";
  }

  return style;
}

function getResponsiveStyle(width, responsive) {
  if (width < 768) {
    return responsive.mobile;
  }
  if (width < 1024) {
    return responsive.tablet;
  }
  return responsive.desktop;
}

export default function AlertContainer({ config, alerts = [], onClose }) {
  const anchorStyle = useMemo(() => getAnchorStyle(config.position.anchor, config.position.margin), [config.position.anchor, config.position.margin]);

  const [viewportWidth, setViewportWidth] = useState(typeof window !== 'undefined' ? window.innerWidth : 1200);

  useEffect(() => {
    const handleResize = () => setViewportWidth(window.innerWidth);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  const responsiveStyle = getResponsiveStyle(viewportWidth, config.responsive);

  return (
    <div style={anchorStyle} className="flex flex-col gap-3">
      {alerts.map((alert) => (
        <Alert
          key={alert.id}
          alert={alert}
          responsiveStyle={{
            width: responsiveStyle.width,
            fontSize: responsiveStyle.fontSize,
            padding: responsiveStyle.padding,
          }}
          onClose={() => onClose(alert.id)}
        />
      ))}
    </div>
  );
}
