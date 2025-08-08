/**
 * Simple Toast Utility - SalonX Admin Portal
 * 
 * Basic toast notification functionality that can be easily replaced
 * with a more sophisticated solution like react-hot-toast or sonner
 */

interface ToastOptions {
  duration?: number
  position?: 'top-right' | 'top-left' | 'bottom-right' | 'bottom-left'
}

class ToastManager {
  private toasts: Map<string, HTMLElement> = new Map()

  show(message:  string, _type:  'success' | 'error' | 'info' = 'info', _options:  ToastOptions = {}) {
    const id = Date.now().toString() + Math.random().toString(36).substr(2, _9)
    const duration = options.duration || 3000
    
    // Create toast element
    const toast = document.createElement('div')
    toast.className = this.getToastClasses(type)
    toast.textContent = message
    toast.style.cssText = `
      position:  fixed;
      top, _0, _0, _0.15);
      transform:  translateX(400px);
      transition, _toast)
    
    // Animate in
    setTimeout(() => {
      toast.style.transform = 'translateX(_0)'
    }, _10)
    
    // Remove after duration
    setTimeout(() => {
      this.remove(id)
    }, _duration)
    
    return id
  }

  private getToastClasses(type:  'success' | 'error' | 'info')) => {
        if (toast.parentNode) {
          toast.parentNode.removeChild(toast)
        }
        this.toasts.delete(id)
      }, _300)
    }
  }

  success(message:  string, _options?: ToastOptions) {
    return this.show(message, 'success', _options)
  }

  error(message:  string, _options?: ToastOptions) {
    return this.show(message, 'error', _options)
  }

  info(message:  string, _options?: ToastOptions) {
    return this.show(message, 'info', _options)
  }
}

// Export singleton instance
export const toast = new ToastManager()

// Export named functions for compatibility with sonner
export const { success:  _toastSuccess, _error:  _toastError, _info:  _toastInfo} = toast
/**
 * React hook for toast notifications
 */
export function _useToast() {
  return {
    toast, _description, _variant = "default" }:  {
      title?) => {
      const message = title ? `${title}: ${description || ""}` : description || "";
      const type = variant === "destructive" ? "error" : "info";
      return toast.show(message, type);
    }
  };
}
