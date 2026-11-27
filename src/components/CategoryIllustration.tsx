import React from 'react';
import { CarCategory } from '../types/leads';

interface CategoryIllustrationProps {
  category: CarCategory;
  className?: string;
}

export const CategoryIllustration: React.FC<CategoryIllustrationProps> = ({
  category,
  className = 'w-8 h-5',
}) => {
  switch (category) {
    case 'suv':
      return (
        <svg
          viewBox="0 0 36 20"
          fill="none"
          className={className}
          aria-hidden="true"
        >
          {/* SUV body silhouette */}
          <path
            d="M4 13.5H2.5C2 13.5 1.5 13 1.5 12.5V10.5C1.5 9.6 2 8.8 2.8 8.5L6.5 7.2L9.8 3.6C10.4 2.9 11.3 2.5 12.2 2.5H24.5C25.6 2.5 26.6 3.1 27.1 4.1L29.2 7.8L32.8 8.6C33.8 8.9 34.5 9.7 34.5 10.7V12.5C34.5 13 34 13.5 33.5 13.5H31.5"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M12 13.5H24"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          {/* Windows */}
          <path
            d="M8.5 7.5L11 4.5H17.5V7.5H8.5Z"
            fill="currentColor"
            fillOpacity="0.14"
            stroke="currentColor"
            strokeWidth="1.1"
            strokeLinejoin="round"
          />
          <path
            d="M19.5 4.5H24.2L26.2 7.5H19.5V4.5Z"
            fill="currentColor"
            fillOpacity="0.14"
            stroke="currentColor"
            strokeWidth="1.1"
            strokeLinejoin="round"
          />
          {/* Wheels */}
          <circle cx="8.5" cy="14" r="2.8" fill="white" fillOpacity="0.6" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="27.5" cy="14" r="2.8" fill="white" fillOpacity="0.6" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      );

    case 'saloon':
      return (
        <svg
          viewBox="0 0 36 20"
          fill="none"
          className={className}
          aria-hidden="true"
        >
          {/* Sleek Saloon / Sedan silhouette */}
          <path
            d="M4.5 13.5H2.5C1.9 13.5 1.5 13.1 1.5 12.5V10.8C1.5 9.9 2.1 9.1 3 8.9L8.2 7.8L12.2 4.2C12.9 3.6 13.8 3.2 14.8 3.2H22.2C23.3 3.2 24.4 3.7 25.1 4.5L28.2 8L32.8 9C33.8 9.2 34.5 10 34.5 11V12.5C34.5 13.1 34.1 13.5 33.5 13.5H31.2"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M11.8 13.5H24.2"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          {/* Cabin window */}
          <path
            d="M10.5 7.8L13.5 5H22.5L25.4 7.8H10.5Z"
            fill="currentColor"
            fillOpacity="0.14"
            stroke="currentColor"
            strokeWidth="1.1"
            strokeLinejoin="round"
          />
          <line x1="18.2" y1="5" x2="18.2" y2="7.8" stroke="currentColor" strokeWidth="1.1" />
          {/* Wheels */}
          <circle cx="8.5" cy="14" r="2.6" fill="white" fillOpacity="0.6" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="27.5" cy="14" r="2.6" fill="white" fillOpacity="0.6" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      );

    case 'electric':
      return (
        <svg
          viewBox="0 0 36 20"
          fill="none"
          className={className}
          aria-hidden="true"
        >
          {/* Modern EV aerodynamic body */}
          <path
            d="M4.5 13.5H2.8C2.1 13.5 1.5 12.9 1.5 12.2V10.6C1.5 9.5 2.2 8.6 3.3 8.3L8.8 7L12.5 3.9C13.2 3.3 14.1 3 15 3H22.5C23.8 3 25 3.6 25.8 4.6L28.5 7.8L32.8 8.9C33.8 9.2 34.5 10.1 34.5 11.1V12.2C34.5 12.9 33.9 13.5 33.2 13.5H31.2"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M11.8 13.5H24.2"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          {/* Lightning bolt badge on side */}
          <path
            d="M18.6 5.5L16.4 9H18.4L17.4 11.8L20.2 8.2H18.1L18.6 5.5Z"
            fill="currentColor"
          />
          {/* Wheels */}
          <circle cx="8.5" cy="14" r="2.6" fill="white" fillOpacity="0.6" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="27.5" cy="14" r="2.6" fill="white" fillOpacity="0.6" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      );

    case 'all':
    default:
      return (
        <svg
          viewBox="0 0 36 20"
          fill="none"
          className={className}
          aria-hidden="true"
        >
          {/* Secondary background car roof */}
          <path
            d="M18.5 5.2L20.8 2.8C21.3 2.3 22 2 22.8 2H28.2C29 2 29.7 2.4 30.2 3L32 5.4"
            stroke="currentColor"
            strokeWidth="1.3"
            strokeLinecap="round"
            strokeOpacity="0.55"
          />
          {/* Primary foreground car */}
          <path
            d="M4.2 13.8H2.5C1.9 13.8 1.5 13.4 1.5 12.8V11C1.5 10.1 2.1 9.4 3 9.1L6.8 8L9.8 4.9C10.4 4.3 11.2 4 12 4H19.8C20.7 4 21.6 4.4 22.2 5.1L24.5 7.9L28.5 8.8C29.4 9 30 9.8 30 10.7V12.8C30 13.4 29.6 13.8 29 13.8H27"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M10.5 13.8H21.2"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M8.8 8L11.2 5.5H19.5L21.5 8H8.8Z"
            fill="currentColor"
            fillOpacity="0.14"
            stroke="currentColor"
            strokeWidth="1.1"
            strokeLinejoin="round"
          />
          {/* Wheels */}
          <circle cx="7.5" cy="14.2" r="2.5" fill="white" fillOpacity="0.6" stroke="currentColor" strokeWidth="1.5" />
          <circle cx="24" cy="14.2" r="2.5" fill="white" fillOpacity="0.6" stroke="currentColor" strokeWidth="1.5" />
        </svg>
      );
  }
};
