export type ConfigData = {
  pth_path: string;
  index_path: string;
  sg_input_device: string;
  sg_output_device: string;
  threhold?: number;
  pitch?: number;
  formant?: number;
  index_rate?: number;
  rms_mix_rate?: number;
  block_time?: number;
  crossfade_length?: number;
  extra_time?: number;
  n_cpu?: number;
  I_noise_reduce?: boolean;
  O_noise_reduce?: boolean;
  use_pv?: boolean;
  f0method?: string;
};

const apiUrl = import.meta.env.VITE_API_URL || "http://127.0.0.1:6242";

async function handleResponse<T>(response: Response): Promise<T> {
  const text = await response.text();
  if (!response.ok) {
    let message = response.statusText;
    try {
      const json = JSON.parse(text);
      message = json.detail ?? json.message ?? message;
    } catch {
      if (text) message = text;
    }
    throw new Error(message || `HTTP error ${response.status}`);
  }
  return text ? JSON.parse(text) : (undefined as unknown as T);
}

export async function getInputDevices(): Promise<string[]> {
  return handleResponse<string[]>(await fetch(`${apiUrl}/inputDevices`));
}

export async function getOutputDevices(): Promise<string[]> {
  return handleResponse<string[]>(await fetch(`${apiUrl}/outputDevices`));
}

export async function postConfig(values: ConfigData): Promise<Record<string, unknown>> {
  return handleResponse<Record<string, unknown>>(
    await fetch(`${apiUrl}/config`, {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(values),
    }),
  );
}

export async function postStart(): Promise<Record<string, unknown>> {
  return handleResponse<Record<string, unknown>>(
    await fetch(`${apiUrl}/start`, {
      method: "POST",
      headers: { "content-type": "application/json" },
    }),
  );
}

export async function postStop(): Promise<Record<string, unknown>> {
  return handleResponse<Record<string, unknown>>(
    await fetch(`${apiUrl}/stop`, {
      method: "POST",
      headers: { "content-type": "application/json" },
    }),
  );
}
