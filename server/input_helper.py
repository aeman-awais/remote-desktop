import sys
import json
import ctypes
import traceback

# Configure stdout/stderr to flush immediately
sys.stdout.reconfigure(line_buffering=True)
sys.stderr.reconfigure(line_buffering=True)

# Set DPI awareness for Windows 10 & 11 to get correct screen metrics
try:
    ctypes.windll.shcore.SetProcessDpiAwareness(2) # PROCESS_PER_MONITOR_DPI_AWARE
except Exception:
    try:
        ctypes.windll.user32.SetProcessDPIAware()
    except Exception:
        pass

# Constants for mouse event flags
MOUSEEVENTF_MOVE = 0x0001
MOUSEEVENTF_LEFTDOWN = 0x0002
MOUSEEVENTF_LEFTUP = 0x0004
MOUSEEVENTF_RIGHTDOWN = 0x0008
MOUSEEVENTF_RIGHTUP = 0x0010
MOUSEEVENTF_MIDDLEDOWN = 0x0020
MOUSEEVENTF_MIDDLEUP = 0x0040
MOUSEEVENTF_ABSOLUTE = 0x8000

# Constants for keyboard event flags
KEYEVENTF_EXTENDEDKEY = 0x0001
KEYEVENTF_KEYUP = 0x0002

# Code to Windows Virtual Key (VK) mapping
CODE_TO_VK = {
    # Letters
    "KeyA": 0x41, "KeyB": 0x42, "KeyC": 0x43, "KeyD": 0x44, "KeyE": 0x45,
    "KeyF": 0x46, "KeyG": 0x47, "KeyH": 0x48, "KeyI": 0x49, "KeyJ": 0x4A,
    "KeyK": 0x4B, "KeyL": 0x4C, "KeyM": 0x4D, "KeyN": 0x4E, "KeyO": 0x4F,
    "KeyP": 0x50, "KeyQ": 0x51, "KeyR": 0x52, "KeyS": 0x53, "KeyT": 0x54,
    "KeyU": 0x55, "KeyV": 0x56, "KeyW": 0x57, "KeyX": 0x58, "KeyY": 0x59,
    "KeyZ": 0x5A,
    
    # Digits
    "Digit0": 0x30, "Digit1": 0x31, "Digit2": 0x32, "Digit3": 0x33, "Digit4": 0x34,
    "Digit5": 0x35, "Digit6": 0x36, "Digit7": 0x37, "Digit8": 0x38, "Digit9": 0x39,
    
    # Special keys
    "Enter": 0x0D,
    "NumpadEnter": 0x0D,
    "Escape": 0x1B,
    "Space": 0x20,
    "Backspace": 0x08,
    "Tab": 0x09,
    
    # Modifiers
    "ShiftLeft": 0xA0, # VK_LSHIFT
    "ShiftRight": 0xA1, # VK_RSHIFT
    "ControlLeft": 0xA2, # VK_LCONTROL
    "ControlRight": 0xA3, # VK_RCONTROL
    "AltLeft": 0xA4, # VK_LMENU
    "AltRight": 0xA5, # VK_RMENU
    "MetaLeft": 0x5B, # VK_LWIN
    "MetaRight": 0x5C, # VK_RWIN
    
    # Navigation & Edit
    "ArrowLeft": 0x25,
    "ArrowUp": 0x26,
    "ArrowRight": 0x27,
    "ArrowDown": 0x28,
    "Home": 0x24,
    "End": 0x23,
    "PageUp": 0x21,
    "PageDown": 0x22,
    "Insert": 0x2D,
    "Delete": 0x2E,
    
    # Function keys
    "F1": 0x70, "F2": 0x71, "F3": 0x72, "F4": 0x73, "F5": 0x74, "F6": 0x75,
    "F7": 0x76, "F8": 0x77, "F9": 0x78, "F10": 0x79, "F11": 0x7A, "F12": 0x7B,
    
    # OEM keys / Punctuation
    "Semicolon": 0xBA,
    "Equal": 0xBB,
    "Comma": 0xBC,
    "Minus": 0xBD,
    "Period": 0xBE,
    "Slash": 0xBF,
    "Backquote": 0xC0,
    "BracketLeft": 0xDB,
    "Backslash": 0xDC,
    "BracketRight": 0xDD,
    "Quote": 0xDE,
    
    # Num Lock, Scroll Lock, Caps Lock
    "NumLock": 0x90,
    "ScrollLock": 0x91,
    "CapsLock": 0x14,
}

KEY_TO_VK = {
    "Enter": 0x0D,
    "Escape": 0x1B,
    " ": 0x20,  # Space
    "Backspace": 0x08,
    "Tab": 0x09,
    "Shift": 0x10,
    "Control": 0x11,
    "Alt": 0x12,
    "Meta": 0x5B,
    "ArrowLeft": 0x25,
    "ArrowUp": 0x26,
    "ArrowRight": 0x27,
    "ArrowDown": 0x28,
    "Home": 0x24,
    "End": 0x23,
    "PageUp": 0x21,
    "PageDown": 0x22,
    "Insert": 0x2D,
    "Delete": 0x2E,
}

# Keys that need the extended key flag set
EXTENDED_KEYS = {
    0x21, 0x22, 0x23, 0x24, 0x25, 0x26, 0x27, 0x28,  # PageUp, PageDown, End, Home, ArrowLeft, ArrowUp, ArrowRight, ArrowDown
    0x2D, 0x2E,                                      # Insert, Delete
    0xA1, 0xA3, 0xA5,                                # RSHIFT, RCONTROL, RMENU
    0x5B, 0x5C                                       # LWIN, RWIN
}

def get_screen_resolution():
    width = ctypes.windll.user32.GetSystemMetrics(0)
    height = ctypes.windll.user32.GetSystemMetrics(1)
    return width, height

def move_mouse(x, y):
    w, h = get_screen_resolution()
    # Coordinates scale from 0.0 - 1.0. Ensure they stay in bounds.
    screen_x = max(0, min(w - 1, int(x * (w - 1))))
    screen_y = max(0, min(h - 1, int(y * (h - 1))))
    ctypes.windll.user32.SetCursorPos(screen_x, screen_y)

def handle_mouse_down(button):
    if button == "left":
        ctypes.windll.user32.mouse_event(MOUSEEVENTF_LEFTDOWN, 0, 0, 0, 0)
    elif button == "right":
        ctypes.windll.user32.mouse_event(MOUSEEVENTF_RIGHTDOWN, 0, 0, 0, 0)
    elif button == "middle":
        ctypes.windll.user32.mouse_event(MOUSEEVENTF_MIDDLEDOWN, 0, 0, 0, 0)

def handle_mouse_up(button):
    if button == "left":
        ctypes.windll.user32.mouse_event(MOUSEEVENTF_LEFTUP, 0, 0, 0, 0)
    elif button == "right":
        ctypes.windll.user32.mouse_event(MOUSEEVENTF_RIGHTUP, 0, 0, 0, 0)
    elif button == "middle":
        ctypes.windll.user32.mouse_event(MOUSEEVENTF_MIDDLEUP, 0, 0, 0, 0)

def get_vk(code, key):
    if code in CODE_TO_VK:
        return CODE_TO_VK[code]
    if key in KEY_TO_VK:
        return KEY_TO_VK[key]
    
    if key and len(key) == 1:
        char = key.upper()
        if 'A' <= char <= 'Z' or '0' <= char <= '9':
            return ord(char)
        # Check standard punctuation keys
        char_map = {
            ';': 0xBA, ':': 0xBA,
            '=': 0xBB, '+': 0xBB,
            ',': 0xBC, '<': 0xBC,
            '-': 0xBD, '_': 0xBD,
            '.': 0xBE, '>': 0xBE,
            '/': 0xBF, '?': 0xBF,
            '`': 0xC0, '~': 0xC0,
            '[': 0xDB, '{': 0xDB,
            '\\': 0xDC, '|': 0xDC,
            ']': 0xDD, '}': 0xDD,
            "'": 0xDE, '"': 0xDE,
        }
        return char_map.get(key)
    return None

def press_key(vk):
    scan_code = ctypes.windll.user32.MapVirtualKeyW(vk, 0)
    flags = 0
    if vk in EXTENDED_KEYS:
        flags |= KEYEVENTF_EXTENDEDKEY
    ctypes.windll.user32.keybd_event(vk, scan_code, flags, 0)

def release_key(vk):
    scan_code = ctypes.windll.user32.MapVirtualKeyW(vk, 0)
    flags = KEYEVENTF_KEYUP
    if vk in EXTENDED_KEYS:
        flags |= KEYEVENTF_EXTENDEDKEY
    ctypes.windll.user32.keybd_event(vk, scan_code, flags, 0)

def main():
    print("Python Input Helper initialized and listening on stdin...")
    for line in sys.stdin:
        line = line.strip()
        if not line:
            continue
        try:
            event = json.loads(line)
            event_type = event.get("type")
            
            if event_type == "mousemove":
                x = event.get("x")
                y = event.get("y")
                if x is not None and y is not None:
                    move_mouse(x, y)
            elif event_type == "mousedown":
                x = event.get("x")
                y = event.get("y")
                button = event.get("button", "left")
                if x is not None and y is not None:
                    move_mouse(x, y)
                handle_mouse_down(button)
            elif event_type == "mouseup":
                x = event.get("x")
                y = event.get("y")
                button = event.get("button", "left")
                if x is not None and y is not None:
                    move_mouse(x, y)
                handle_mouse_up(button)
            elif event_type == "keydown":
                code = event.get("code")
                key = event.get("key")
                vk = get_vk(code, key)
                if vk is not None:
                    press_key(vk)
            elif event_type == "keyup":
                code = event.get("code")
                key = event.get("key")
                vk = get_vk(code, key)
                if vk is not None:
                    release_key(vk)
                    
        except Exception as e:
            sys.stderr.write(f"Error handling command '{line}': {e}\n")
            traceback.print_exc(file=sys.stderr)

if __name__ == "__main__":
    main()
