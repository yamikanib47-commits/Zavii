import React from 'react';
import { CarCategory } from '../types/leads';

interface CategoryIllustrationProps {
  category: CarCategory;
  className?: string;
}

export const CategoryIllustration: React.FC<CategoryIllustrationProps> = ({
  category,
  className = 'w-11 h-7',
}) => {
  switch (category) {
    case 'sedan':
      return (
        <svg viewBox="0 0 80 44" fill="none" className={className} aria-hidden="true">
          {/* Ground shadow */}
          <ellipse cx="40" cy="37.5" rx="33" ry="2.6" fill="#0F1633" fillOpacity="0.16" />
          {/* Main 3-box sedan body */}
          <path
            d="M7.5 29.5L8.4 23.2C8.8 20.9 10.6 19.3 13 18.8L22.5 17.2L30.8 10.4C32.4 9.1 34.4 8.5 36.5 8.5H50.2C52.8 8.5 55.2 9.7 56.9 11.7L62.2 18L70.4 19.8C72.6 20.3 74 22.1 74 24.4V28.4C74 29.7 73 30.8 71.7 30.8H8.8C8 30.8 7.3 30.2 7.5 29.5Z"
            fill="#FFFFFF"
            stroke="#0F1633"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          {/* Lower body shading */}
          <path
            d="M8.5 25.5H73.2V28.5C73.2 29.6 72.3 30.4 71.2 30.4H9.6C8.8 30.4 8.3 29.8 8.4 29L8.5 25.5Z"
            fill="#DCE2F0"
          />
          {/* Cabin glass */}
          <path
            d="M25.6 17.5L32.4 11.4C33.4 10.6 34.6 10.2 35.9 10.2H49.4C51.4 10.2 53.2 11.1 54.4 12.6L58.4 17.5H25.6Z"
            fill="#1D2748"
          />
          {/* Window reflection & B-pillar */}
          <path d="M28.5 16.8L33.5 11.4H39.8L38.2 16.8H28.5Z" fill="#7D93C4" fillOpacity="0.45" />
          <line x1="42.2" y1="10.2" x2="42.2" y2="17.5" stroke="#FFFFFF" strokeWidth="1.5" />
          {/* Side mirror */}
          <rect x="27.2" y="16.4" width="3.8" height="2.4" rx="1" fill="#0F1633" />
          {/* Headlight & taillight */}
          <path d="M8.6 21.8L12.8 21.4L11.8 23.8H8.3L8.6 21.8Z" fill="#F6C358" />
          <path d="M70.8 20.6L73.6 21.1V23.7H70.4L70.8 20.6Z" fill="#E45858" />
          {/* Door crease & handles */}
          <path d="M24 22.6H58.5" stroke="#0F1633" strokeOpacity="0.24" strokeWidth="1" strokeLinecap="round" />
          <rect x="36.2" y="20.4" width="3.4" height="1.2" rx="0.6" fill="#0F1633" fillOpacity="0.55" />
          <rect x="48.5" y="20.4" width="3.4" height="1.2" rx="0.6" fill="#0F1633" fillOpacity="0.55" />
          {/* Wheel arches & alloy wheels */}
          <circle cx="20.5" cy="30.5" r="6.4" fill="#0F1633" />
          <circle cx="20.5" cy="30.5" r="3.6" fill="#E8ECF6" />
          <circle cx="20.5" cy="30.5" r="1.4" fill="#0F1633" />
          <circle cx="60.5" cy="30.5" r="6.4" fill="#0F1633" />
          <circle cx="60.5" cy="30.5" r="3.6" fill="#E8ECF6" />
          <circle cx="60.5" cy="30.5" r="1.4" fill="#0F1633" />
        </svg>
      );

    case 'hatchback':
      return (
        <svg viewBox="0 0 80 44" fill="none" className={className} aria-hidden="true">
          {/* Ground shadow */}
          <ellipse cx="40" cy="37.5" rx="30" ry="2.6" fill="#0F1633" fillOpacity="0.16" />
          {/* Compact 2-box hatchback body with sloped rear hatch */}
          <path
            d="M11 29.4L11.8 23.2C12.2 20.9 13.8 19.2 16.2 18.6L23.5 16.9L31.4 9.6C32.9 8.2 34.9 7.6 37 7.6H56.2C58.6 7.6 60.8 8.9 62 11L66.8 19.4C67.7 21 68.2 22.8 68.2 24.7V28.4C68.2 29.7 67.2 30.8 65.9 30.8H12.4C11.5 30.8 10.9 30.2 11 29.4Z"
            fill="#FFFFFF"
            stroke="#0F1633"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          {/* Rear roof spoiler accent */}
          <path d="M56.5 7.6L61.2 7.2L60.2 9.4" stroke="#0F1633" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          {/* Lower body shading */}
          <path
            d="M12 25.4H67.4V28.4C67.4 29.5 66.5 30.3 65.4 30.3H13.2C12.4 30.3 11.8 29.7 11.9 28.9L12 25.4Z"
            fill="#DCE2F0"
          />
          {/* Glass greenhouse */}
          <path
            d="M26.8 17.2L33.1 10.7C34 9.8 35.1 9.4 36.4 9.4H54.4C56.2 9.4 57.9 10.4 58.8 12L61.8 17.2H26.8Z"
            fill="#1D2748"
          />
          <path d="M29.4 16.5L34.2 10.6H40.6L39 16.5H29.4Z" fill="#7D93C4" fillOpacity="0.45" />
          <line x1="43.8" y1="9.4" x2="43.8" y2="17.2" stroke="#FFFFFF" strokeWidth="1.5" />
          <line x1="55.6" y1="9.7" x2="57.2" y2="17.2" stroke="#FFFFFF" strokeWidth="1.3" />
          {/* Side mirror */}
          <rect x="28.2" y="16.1" width="3.6" height="2.3" rx="1" fill="#0F1633" />
          {/* Headlight & taillight */}
          <path d="M12.2 21.6L16.3 21.1L15.3 23.6H11.9L12.2 21.6Z" fill="#F6C358" />
          <path d="M64.6 19.4L67.6 20.1V23.4H64.3L64.6 19.4Z" fill="#E45858" />
          {/* Door crease & handles */}
          <path d="M25.5 22.4H58.5" stroke="#0F1633" strokeOpacity="0.24" strokeWidth="1" strokeLinecap="round" />
          <rect x="37.4" y="20.2" width="3.2" height="1.2" rx="0.6" fill="#0F1633" fillOpacity="0.55" />
          <rect x="49.2" y="20.2" width="3.2" height="1.2" rx="0.6" fill="#0F1633" fillOpacity="0.55" />
          {/* Wheels */}
          <circle cx="22.5" cy="30.5" r="6.2" fill="#0F1633" />
          <circle cx="22.5" cy="30.5" r="3.5" fill="#E8ECF6" />
          <circle cx="22.5" cy="30.5" r="1.3" fill="#0F1633" />
          <circle cx="57.2" cy="30.5" r="6.2" fill="#0F1633" />
          <circle cx="57.2" cy="30.5" r="3.5" fill="#E8ECF6" />
          <circle cx="57.2" cy="30.5" r="1.3" fill="#0F1633" />
        </svg>
      );

    case 'suv':
      return (
        <svg viewBox="0 0 80 44" fill="none" className={className} aria-hidden="true">
          {/* Ground shadow */}
          <ellipse cx="40" cy="38.2" rx="33" ry="2.5" fill="#0F1633" fillOpacity="0.16" />
          {/* Roof rails */}
          <path d="M31.5 6.8H59.5" stroke="#0F1633" strokeWidth="1.5" strokeLinecap="round" />
          {/* Taller high-riding SUV body */}
          <path
            d="M8.5 28.8L9.2 21.4C9.5 18.8 11.4 16.9 14 16.4L23.5 14.8L30.2 8.2C31.5 7 33.2 6.4 35 6.4H60.8C63.2 6.4 65.4 7.7 66.6 9.8L70.8 17.4C71.6 18.9 72 20.6 72 22.3V27.4C72 28.8 70.9 29.8 69.5 29.8H9.8C9 29.8 8.4 29.3 8.5 28.8Z"
            fill="#FFFFFF"
            stroke="#0F1633"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          {/* Lower rugged cladding */}
          <path
            d="M9.4 25.2H71.2V27.6C71.2 28.6 70.4 29.4 69.4 29.4H10.5C9.8 29.4 9.2 28.8 9.3 28.1L9.4 25.2Z"
            fill="#CBD3E6"
          />
          {/* 3-pane SUV windows */}
          <path
            d="M26.5 15.2L31.9 9.3C32.7 8.5 33.7 8.1 34.8 8.1H59.8C61.5 8.1 63 9 63.8 10.5L66.8 15.2H26.5Z"
            fill="#1D2748"
          />
          <path d="M28.8 14.5L32.8 9.2H39.5L38.1 14.5H28.8Z" fill="#7D93C4" fillOpacity="0.45" />
          <line x1="42.5" y1="8.1" x2="42.5" y2="15.2" stroke="#FFFFFF" strokeWidth="1.5" />
          <line x1="55.2" y1="8.1" x2="56.2" y2="15.2" stroke="#FFFFFF" strokeWidth="1.4" />
          {/* Side mirror */}
          <rect x="27.2" y="14.2" width="3.8" height="2.5" rx="1" fill="#0F1633" />
          {/* Headlight & taillight */}
          <path d="M9.6 19.4L14.2 19L13.2 21.8H9.4L9.6 19.4Z" fill="#F6C358" />
          <path d="M68.5 17.8L71.6 18.5V22H68.2L68.5 17.8Z" fill="#E45858" />
          {/* Door crease & handles */}
          <path d="M25.5 20.8H61" stroke="#0F1633" strokeOpacity="0.24" strokeWidth="1" strokeLinecap="round" />
          <rect x="36.5" y="18.6" width="3.4" height="1.2" rx="0.6" fill="#0F1633" fillOpacity="0.55" />
          <rect x="49.5" y="18.6" width="3.4" height="1.2" rx="0.6" fill="#0F1633" fillOpacity="0.55" />
          {/* Larger SUV wheels & raised clearance */}
          <circle cx="20.5" cy="30.2" r="7" fill="#0F1633" />
          <circle cx="20.5" cy="30.2" r="3.9" fill="#E8ECF6" />
          <circle cx="20.5" cy="30.2" r="1.5" fill="#0F1633" />
          <circle cx="59.8" cy="30.2" r="7" fill="#0F1633" />
          <circle cx="59.8" cy="30.2" r="3.9" fill="#E8ECF6" />
          <circle cx="59.8" cy="30.2" r="1.5" fill="#0F1633" />
        </svg>
      );

    case 'pickup':
      return (
        <svg viewBox="0 0 80 44" fill="none" className={className} aria-hidden="true">
          {/* Ground shadow */}
          <ellipse cx="40" cy="38.2" rx="34" ry="2.5" fill="#0F1633" fillOpacity="0.16" />
          {/* Double-cab pickup truck with distinct open rear cargo bed */}
          <path
            d="M7 28.6L7.8 21C8.1 18.4 10 16.5 12.6 16L22.8 14.5L29.6 7.8C30.8 6.7 32.4 6.1 34 6.1H47.6C48.8 6.1 49.8 7 50 8.2L51.4 16.6H71.2C72.6 16.6 73.6 17.7 73.6 19.1V27.6C73.6 28.9 72.6 29.8 71.2 29.8H8.4C7.6 29.8 6.9 29.3 7 28.6Z"
            fill="#FFFFFF"
            stroke="#0F1633"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          {/* Bed rail accent */}
          <path d="M51.4 16.6H72" stroke="#0F1633" strokeWidth="1.8" strokeLinecap="round" />
          {/* Lower rugged rocker panel */}
          <path
            d="M8.2 25.2H72.8V27.6C72.8 28.6 72 29.4 71 29.4H9.4C8.6 29.4 8 28.8 8.1 28.1L8.2 25.2Z"
            fill="#CBD3E6"
          />
          {/* Crew-cab windows */}
          <path
            d="M25.6 14.9L30.8 9C31.5 8.2 32.5 7.8 33.6 7.8H46.8C47.6 7.8 48.2 8.4 48.4 9.2L49.4 14.9H25.6Z"
            fill="#1D2748"
          />
          <path d="M27.8 14.2L31.6 8.9H37.2L36 14.2H27.8Z" fill="#7D93C4" fillOpacity="0.45" />
          <line x1="39.4" y1="7.8" x2="39.4" y2="14.9" stroke="#FFFFFF" strokeWidth="1.5" />
          {/* Side mirror */}
          <rect x="25.8" y="13.8" width="3.8" height="2.6" rx="1" fill="#0F1633" />
          {/* Headlight & taillight */}
          <path d="M8.2 19.1L12.8 18.7L11.8 21.5H8L8.2 19.1Z" fill="#F6C358" />
          <path d="M70.8 18.2H73.2V22H70.4L70.8 18.2Z" fill="#E45858" />
          {/* Cab gap & handles */}
          <line x1="50.6" y1="16.6" x2="50.6" y2="29.4" stroke="#0F1633" strokeOpacity="0.3" strokeWidth="1.1" />
          <rect x="33.8" y="18.2" width="3.2" height="1.2" rx="0.6" fill="#0F1633" fillOpacity="0.55" />
          <rect x="44" y="18.2" width="3.2" height="1.2" rx="0.6" fill="#0F1633" fillOpacity="0.55" />
          {/* Off-road wheels */}
          <circle cx="19.5" cy="30.2" r="7" fill="#0F1633" />
          <circle cx="19.5" cy="30.2" r="3.8" fill="#E8ECF6" />
          <circle cx="19.5" cy="30.2" r="1.5" fill="#0F1633" />
          <circle cx="60.5" cy="30.2" r="7" fill="#0F1633" />
          <circle cx="60.5" cy="30.2" r="3.8" fill="#E8ECF6" />
          <circle cx="60.5" cy="30.2" r="1.5" fill="#0F1633" />
        </svg>
      );

    case 'other':
      return (
        <svg viewBox="0 0 80 44" fill="none" className={className} aria-hidden="true">
          {/* Ground shadow */}
          <ellipse cx="41" cy="37.8" rx="34" ry="2.5" fill="#0F1633" fillOpacity="0.16" />
          {/* Background light commercial / Canter cab-over silhouette */}
          <path
            d="M36 25.5V9.5C36 8.4 36.9 7.5 38 7.5H68C69.1 7.5 70 8.4 70 9.5V25.5H36Z"
            fill="#CBD3E6"
            stroke="#0F1633"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path
            d="M27.5 25.5V16.2C27.5 14 29 12.1 31.2 11.7L36 10.8V25.5H27.5Z"
            fill="#DCE2F0"
            stroke="#0F1633"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path d="M29.4 17.5L30.8 13.4H34.5V17.5H29.4Z" fill="#1D2748" fillOpacity="0.8" />
          {/* Foreground sleek Coupe / Electric silhouette */}
          <path
            d="M7.5 29.8L8.4 24.4C8.9 21.8 11 19.9 13.6 19.5L22.5 18.2L30.8 12.6C32.4 11.5 34.4 11 36.4 11H45.2C48 11 50.6 12.4 52.4 14.6L56.6 19.2L62.6 20.6C64.4 21 65.6 22.6 65.6 24.5V28.8C65.6 29.9 64.7 30.8 63.6 30.8H8.6C7.9 30.8 7.4 30.4 7.5 29.8Z"
            fill="#FFFFFF"
            stroke="#0F1633"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          {/* Coupe roofline window */}
          <path
            d="M25.5 18.4L32.2 13.6C33.2 12.9 34.3 12.6 35.5 12.6H44.4C46.4 12.6 48.2 13.5 49.5 15L52.8 18.4H25.5Z"
            fill="#1D2748"
          />
          <path d="M28.4 17.8L33.4 13.6H40.5L39.1 17.8H28.4Z" fill="#7D93C4" fillOpacity="0.45" />
          {/* Small EV bolt accent on coupe door */}
          <path d="M38.5 21.4L36.2 24.6H38.1L37.2 27.2L40 23.9H38.1L38.5 21.4Z" fill="#118C5B" />
          {/* Headlight & taillight */}
          <path d="M8.6 23L12.4 22.6L11.5 24.6H8.3L8.6 23Z" fill="#F6C358" />
          <path d="M62.4 21.4L65 22V24.4H62L62.4 21.4Z" fill="#E45858" />
          {/* Wheels */}
          <circle cx="19" cy="30.6" r="6" fill="#0F1633" />
          <circle cx="19" cy="30.6" r="3.4" fill="#E8ECF6" />
          <circle cx="19" cy="30.6" r="1.3" fill="#0F1633" />
          <circle cx="53.5" cy="30.6" r="6" fill="#0F1633" />
          <circle cx="53.5" cy="30.6" r="3.4" fill="#E8ECF6" />
          <circle cx="53.5" cy="30.6" r="1.3" fill="#0F1633" />
        </svg>
      );

    case 'all':
    default:
      return (
        <svg viewBox="0 0 80 44" fill="none" className={className} aria-hidden="true">
          {/* Ground shadow */}
          <ellipse cx="40" cy="37.8" rx="34" ry="2.5" fill="#0F1633" fillOpacity="0.16" />
          {/* Background SUV silhouette */}
          <path
            d="M32 27V19.6L37.5 13.4C38.6 12.2 40.2 11.5 41.8 11.5H61.5C63.4 11.5 65.1 12.6 66 14.3L69.5 21V27H32Z"
            fill="#CBD3E6"
            stroke="#0F1633"
            strokeWidth="1.4"
            strokeLinejoin="round"
          />
          <path
            d="M37.8 19.2L41.4 14.2H59.5L62.5 19.2H37.8Z"
            fill="#1D2748"
            fillOpacity="0.85"
          />
          {/* Foreground Sedan silhouette */}
          <path
            d="M7 29.8L7.8 24.4C8.2 22.1 10 20.5 12.4 20L20.5 18.6L27.8 12.8C29.2 11.7 31 11.1 32.8 11.1H44.6C46.9 11.1 49.1 12.2 50.6 14L55.2 19.4L62.2 21C64.2 21.4 65.5 23.1 65.5 25.1V28.8C65.5 29.9 64.6 30.8 63.5 30.8H8.2C7.4 30.8 6.8 30.4 7 29.8Z"
            fill="#FFFFFF"
            stroke="#0F1633"
            strokeWidth="1.6"
            strokeLinejoin="round"
          />
          <path
            d="M23.6 18.8L29.4 13.6C30.2 12.9 31.2 12.6 32.3 12.6H43.8C45.5 12.6 47.1 13.4 48.2 14.8L51.8 18.8H23.6Z"
            fill="#1D2748"
          />
          <path d="M26 18.2L30.4 13.6H36.2L34.8 18.2H26Z" fill="#7D93C4" fillOpacity="0.45" />
          <line x1="38.5" y1="12.6" x2="38.5" y2="18.8" stroke="#FFFFFF" strokeWidth="1.4" />
          <path d="M8.2 23.1L11.8 22.7L11 24.7H7.9L8.2 23.1Z" fill="#F6C358" />
          {/* Wheels */}
          <circle cx="18.5" cy="30.6" r="5.9" fill="#0F1633" />
          <circle cx="18.5" cy="30.6" r="3.3" fill="#E8ECF6" />
          <circle cx="18.5" cy="30.6" r="1.2" fill="#0F1633" />
          <circle cx="53.5" cy="30.6" r="5.9" fill="#0F1633" />
          <circle cx="53.5" cy="30.6" r="3.3" fill="#E8ECF6" />
          <circle cx="53.5" cy="30.6" r="1.2" fill="#0F1633" />
        </svg>
      );
  }
};
