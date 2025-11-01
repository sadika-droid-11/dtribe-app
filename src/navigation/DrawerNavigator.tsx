import React, { useEffect, useState } from 'react';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { DrawerContent } from './DrawerContent';
import { DrawerParamList } from '@/types';
import { MainNavigator } from './MainNavigator';
import { MyDiscoveryScreen, MyBusinessScreen, PointsScreen, CreateBusinessScreen } from '@/screens/main';
import { useNavigationState } from '@react-navigation/native';

const Drawer = createDrawerNavigator<DrawerParamList>();

// List of main tab screens (these typically don't have back buttons)
const MAIN_TAB_SCREENS = ['Home', 'Ask', 'Create', 'Discover', 'Profile', 'TabNavigator'];

// List of screens that have back buttons and should disable drawer swiping
const SCREENS_WITH_BACK_BUTTON = [
  'ExploreContent',
  'Settings',
  'SectionSelection',
  'CategorySelection',
  'CreateSocial',
  'CreateBusiness',
  'NetworkError',
  'AskDetails',
  'MyAsks',
  'AskList',
  'CreateAsk',
  'EditAsk',
  'ViewAsk',
  'Profile',
  'EditProfile',
  'Notifications',
  'BusinessDetails'
];

export const DrawerNavigator: React.FC = () => {
  // Track navigation state to determine if current screen has a back button
  const navigationState = useNavigationState(state => state);
  const [swipeEnabled, setSwipeEnabled] = useState(true);
  
  // Check if current route should disable drawer swipe
  useEffect(() => {
    if (!navigationState) return;
    
    try {
      // Get the nested state for the main stack
      const mainStackState = navigationState.routes[0]?.state;
      if (!mainStackState || !mainStackState.routes) return;
      
      // Find the current active route in the main stack
      const currentIndex = mainStackState.index;
      if (currentIndex === undefined || !Array.isArray(mainStackState.routes) || currentIndex >= mainStackState.routes.length) return;
      
      const currentRoute = mainStackState.routes[currentIndex];
      if (!currentRoute || !currentRoute.name) return;
      
      // First check: Is this a main tab screen? (These don't have back buttons)
      const isMainTabScreen = MAIN_TAB_SCREENS.includes(currentRoute.name);
      
      // Second check: Is this a screen in our known list with back buttons?
      const isInBackButtonList = SCREENS_WITH_BACK_BUTTON.includes(currentRoute.name);
      
      // Third check: Check if this is a nested screen (which typically has back navigation)
      const hasNestedState = !!currentRoute.state;
      const nestedIndex = hasNestedState ? (currentRoute.state?.index ?? 0) : 0;
      const isNestedScreen = hasNestedState && nestedIndex > 0;
      
      // Determine if we should disable drawer swiping:
      // 1. Enable for main tab screens
      // 2. Disable for screens in our explicit list
      // 3. Disable for nested screens (which typically have back navigation)
      // 4. Default to disable for unknown screens to be safe
      const shouldEnableSwipe = isMainTabScreen && !isInBackButtonList && !isNestedScreen;
      
      setSwipeEnabled(shouldEnableSwipe);
    } catch (error) {
      // Default to disabling swipe if there's an error to be safe
      setSwipeEnabled(false);
    }
  }, [navigationState]);

  return (
    <Drawer.Navigator
      drawerContent={(props) => <DrawerContent {...props} />}
      screenOptions={{
        headerShown: false,
        drawerType: 'front',
        drawerPosition: 'left',
        swipeEnabled: swipeEnabled,
        swipeEdgeWidth: 50,
        drawerStyle: {
          backgroundColor: 'transparent',
          width: '85%', // Adjust width for better proportion
        },
      }}
    >
      <Drawer.Screen name="MainTabs" component={MainNavigator} />
      <Drawer.Screen name="MyDiscovery" component={MyDiscoveryScreen} />
      <Drawer.Screen name="MyBusiness" component={MyBusinessScreen} />
      <Drawer.Screen name="CreateBusiness" component={CreateBusinessScreen} />
      <Drawer.Screen name="Points" component={PointsScreen} />
    </Drawer.Navigator>
  );
};
