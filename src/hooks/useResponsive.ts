import { useState, useEffect } from 'react';

type DeviceType = 'mobile' | 'tablet' | 'desktop';

interface ResponsiveState {
  deviceType: DeviceType;
  isMobile: boolean;
  isTablet: boolean;
  isDesktop: boolean;
  isTouchDevice: boolean;
}

const BREAKPOINTS = {
  mobile: 640,
  tablet: 1024,
};

export function useResponsive(): ResponsiveState {
  const [state, setState] = useState<ResponsiveState>(() => getResponsiveState());

  useEffect(() => {
    const handleResize = () => setState(getResponsiveState());
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return state;
}

function getResponsiveState(): ResponsiveState {
  const width = typeof window !== 'undefined' ? window.innerWidth : 1024;
  const isTouchDevice = typeof window !== 'undefined' && 
    ('ontouchstart' in window || navigator.maxTouchPoints > 0);

  let deviceType: DeviceType = 'desktop';
  if (width < BREAKPOINTS.mobile) {
    deviceType = 'mobile';
  } else if (width < BREAKPOINTS.tablet) {
    deviceType = 'tablet';
  }

  return {
    deviceType,
    isMobile: deviceType === 'mobile',
    isTablet: deviceType === 'tablet',
    isDesktop: deviceType === 'desktop',
    isTouchDevice,
  };
}
