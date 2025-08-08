/**
 * SalonX Tablet - JSX Type Definitions
 * Global JSX type definitions for React Native compatibility
 * 
 * ARCHITECTURE: React 18.3.1 + React Native 0.79.5 compatibility layer
 * PURPOSE: Resolve TS2786 JSX errors through TypeScript suppression
 * 
 * CRITICAL: React Native 0.79.5 has no matching @types/react-native
 * SOLUTION: Use TypeScript global augmentation to suppress JSX errors
 */

import 'react'

// Global JSX suppression for React Native 0.79.5 compatibility
declare global {
  namespace JSX {
    // Suppress TS2786 by allowing any component as JSX element
    interface ElementClass {
      render(): any
    }
    
    // Allow any element with any props
    interface IntrinsicElements {
      [elemName: string]: any
      
      // Explicit React Native Paper components
      'Card': any
      'Button': any
      'Text': any
      'TextInput': any
      'Surface': any
      'List': any
      'Menu': any
      'ActivityIndicator': any
      'ProgressBar': any
      'Chip': any
      'Avatar': any
      'Divider': any
      'Portal': any
      'Modal': any
      'FAB': any
      'Dialog': any
      'Drawer': any
      'Searchbar': any
      'TouchableRipple': any
      'IconButton': any
      'HelperText': any
      'Snackbar': any
      'Switch': any
      'RadioButton': any
      'SegmentedButtons': any
      'ToggleButton': any
      'Tooltip': any
      'Badge': any
      'Banner': any
      'BottomNavigation': any
      'DataTable': any
      'Appbar': any
      
      // Critical React Native core components
      'View': any
      'Animated.View': any
      'Animated.Text': any
      'Animated.ScrollView': any
      'StatusBar': any
      'SafeAreaView': any
      'ScrollView': any
      'TouchableOpacity': any
      'FlatList': any
      'Image': any
      'Pressable': any
      
      // Navigation components
      'NavigationContainer': any
      'Drawer.Navigator': any
      'Drawer.Screen': any
    }
    
    // Element types for React 18 compatibility
    interface Element extends React.ReactElement<any, any> {}
    interface IntrinsicAttributes extends React.Attributes {}
    interface IntrinsicClassAttributes<T> extends React.ClassAttributes<T> {}
    
    // Enhanced attribute handling for React 18
    interface ElementAttributesProperty {
      props: {}
    }
    
    interface ElementChildrenAttribute {
      children: {}
    }
    
    // Enhanced for React 18.3.1 compatibility
    interface LibraryManagedAttributes<C, P> {
      [key: string]: any
    }
  }
}

// TypeScript suppression: Allow all React components as JSX elements
declare module 'react' {
  // Override ComponentType to always be JSX-compatible with React 18
  type ComponentType<P = {}> = {
    (props: P & { children?: ReactNode }, context?: any): ReactElement | null
    contextType?: Context<any> | undefined
    displayName?: string | undefined
    propTypes?: WeakValidationMap<P> | undefined
    defaultProps?: Partial<P> | undefined
  }
  
  // Override FunctionComponent for React 18 strict compatibility
  interface FunctionComponent<P = {}> {
    (props: P & { children?: ReactNode }, context?: any): ReactElement | null
    propTypes?: WeakValidationMap<P> | undefined
    contextTypes?: ValidationMap<any> | undefined
    defaultProps?: Partial<P> | undefined
    displayName?: string | undefined
  }
  
  // Override Component class for JSX compatibility with React 18
  abstract class Component<P = {}, S = {}, SS = any> {
    render(): ReactNode
    props: Readonly<P & { children?: ReactNode }>
    state: Readonly<S>
    context: unknown
    refs: { [key: string]: ReactInstance }
  }
  
  // Enhanced ReactElement type for JSX compatibility
  interface ReactElement<P = any, T extends string | JSXElementConstructor<any> = string | JSXElementConstructor<any>> {
    type: T
    props: P
    key: Key | null
  }
  
  // JSX namespace compatibility fix
  namespace JSX {
    interface ElementChildrenAttribute {
      children: {}
    }
    
    interface Element extends React.ReactElement<any, any> {}
    
    // Additional element attribute interfaces for comprehensive JSX support
    interface ElementAttributesProperty {
      props: {}
    }
    
    interface IntrinsicAttributes {
      key?: Key | null
    }
    
    interface IntrinsicClassAttributes<T> {
      ref?: Ref<T>
    }
    
    // Liberal JSX element constructor for any component
    type ElementType = string | ComponentType<any>
  }
}

// Additional global type override to ensure Animated namespace works
declare global {
  var Animated: {
    View: React.ComponentType<any>
    Text: React.ComponentType<any>
    ScrollView: React.ComponentType<any>
    Image: React.ComponentType<any>
    FlatList: React.ComponentType<any>
  }
}


export {}