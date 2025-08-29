import { contextBridge, ipcRenderer } from "electron";
import { electronAPI } from "@electron-toolkit/preload";

interface Participant {
  id: number;
 
}

// Custom APIs for renderer
const api = {
  minimizeWindow: (): void => ipcRenderer.send("minimize-window"),

  maximizeWindow: (): void => ipcRenderer.send("maximize-window"),

  closeWindow: (): void => ipcRenderer.send("close-window"),

  checkInternetConnection: (): void => ipcRenderer.send("check-network-status"),

  subscribeToConnectivity: (callback: (data: { status: string; message: string }) => void) => {
    const subscription = (_event, data: { status: string; message: string }):void => {
      callback(data);
    };
    ipcRenderer.on("connectivity-changed", subscription);
    return (): void => {
      ipcRenderer.removeListener("connectivity-changed", subscription);
    };
  },

  getInitialConnectivityStatus: (): Promise<void> => ipcRenderer.invoke("get-initial-status"),

  getParticipantsCount: (): Promise<void> => ipcRenderer.invoke("get-participants-count"),

  clearParticipants: (): Promise<void> => ipcRenderer.invoke("clear-participants"),

  importCSV: (): Promise<{
    success: boolean;
    stats?: {
      processed: number;
      skipped: number;
      errors: number;
    };
    error?: string;
  }> => ipcRenderer.invoke("import-csv"),

  getDrawParticipants: (options: {
    minPoints?: number;
    county?: string | null;
  }): Promise<{
    success: boolean;
    participants?: Participant[];
    error?: string;
  }> => ipcRenderer.invoke("get-draw-participants", options),

  getParticipants: (): Promise<{
    success: boolean;
    participants?: Participant[];
    total?: number;
    error?: string;
  }> => ipcRenderer.invoke("get-participants"),

  toggleParticipantBlock: (params: {
    id: number;
    blocked: boolean
  }): Promise<{
    success: boolean;
    error?: string;
  }> => ipcRenderer.invoke("toggle-participant-block", params)

};

// Use `contextBridge` APIs to expose Electron APIs to
// renderer only if context isolation is enabled, otherwise
// just add to the DOM global.
if (process.contextIsolated) {
  try {
    contextBridge.exposeInMainWorld("electron", electronAPI);
    contextBridge.exposeInMainWorld("api", api);
  } catch (error) {
    console.error(error);
  }
} else {
  // @ts-ignore (define in dts)
  window.electron = electronAPI;
  // @ts-ignore (define in dts)
  window.api = api;
}
