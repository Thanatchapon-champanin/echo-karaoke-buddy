import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { getInputDevices, getOutputDevices, postConfig, postStart, postStop, type ConfigData } from "@/lib/backend-api";

const defaultConfig: ConfigData = {
  pth_path: "",
  index_path: "",
  sg_input_device: "",
  sg_output_device: "",
  threhold: -60,
  pitch: 0,
  formant: 0,
  index_rate: 0.3,
  rms_mix_rate: 0.0,
  block_time: 0.25,
  crossfade_length: 0.05,
  extra_time: 2.5,
  n_cpu: 4,
  I_noise_reduce: false,
  O_noise_reduce: false,
  use_pv: false,
  f0method: "fcpe",
};

export function BackendPanel() {
  const [config, setConfig] = useState<ConfigData>(defaultConfig);
  const [message, setMessage] = useState<string | null>(null);

  const inputDevicesQuery = useQuery<string[]>({
    queryKey: ["inputDevices"],
    queryFn: getInputDevices,
    staleTime: 1000 * 60 * 5,
  });
  const outputDevicesQuery = useQuery<string[]>({
    queryKey: ["outputDevices"],
    queryFn: getOutputDevices,
    staleTime: 1000 * 60 * 5,
  });

  const configMutation = useMutation<Record<string, unknown>, Error, ConfigData>({
    mutationFn: postConfig,
    onSuccess: () => setMessage("Configuration saved successfully."),
    onError: (error: unknown) => setMessage(error instanceof Error ? error.message : "Failed to save configuration."),
  });
  const startMutation = useMutation<Record<string, unknown>, Error, void>({
    mutationFn: postStart,
    onSuccess: () => setMessage("Audio conversion started."),
    onError: (error: unknown) => setMessage(error instanceof Error ? error.message : "Failed to start conversion."),
  });
  const stopMutation = useMutation<Record<string, unknown>, Error, void>({
    mutationFn: postStop,
    onSuccess: () => setMessage("Audio conversion stopped."),
    onError: (error: unknown) => setMessage(error instanceof Error ? error.message : "Failed to stop conversion."),
  });

  const deviceOptions = (items?: string[]) => (
    items && items.length > 0 ? (
      items.map((item) => <option key={item} value={item}>{item}</option>)
    ) : (
      <option value="">No devices found</option>
    )
  );

  return (
    <section className="mt-10 rounded-3xl bg-slate-950/95 p-6 text-slate-100 shadow-xl shadow-slate-200/10 ring-1 ring-slate-900/5">
      <div className="mb-6 flex flex-col gap-2 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-2xl font-semibold text-white">Backend Voice Conversion</h2>
          <p className="text-sm text-slate-400">เชื่อมต่อ frontend กับ backend ของ RVC API</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button type="button" variant="secondary" size="sm" onClick={() => {
            inputDevicesQuery.refetch();
            outputDevicesQuery.refetch();
            setMessage("Refreshing devices...");
          }}>
            Refresh devices
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={() => configMutation.mutate(config)}
            disabled={configMutation.isPending}
          >
            Save Config
          </Button>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="space-y-4 rounded-2xl bg-slate-900/80 p-4 ring-1 ring-slate-700/70">
          <div>
            <Label htmlFor="pth_path">Model .pth path</Label>
            <Input
              id="pth_path"
              value={config.pth_path}
              onChange={(event) => setConfig((prev) => ({ ...prev, pth_path: event.target.value }))}
              placeholder="e.g. assets/pretrained/model.pth"
            />
          </div>
          <div>
            <Label htmlFor="index_path">Index file path</Label>
            <Input
              id="index_path"
              value={config.index_path}
              onChange={(event) => setConfig((prev) => ({ ...prev, index_path: event.target.value }))}
              placeholder="e.g. assets/indices/index.npy"
            />
          </div>
          <div>
            <Label htmlFor="sg_input_device">Input device</Label>
            <select
              id="sg_input_device"
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              value={config.sg_input_device}
              onChange={(event) => setConfig((prev) => ({ ...prev, sg_input_device: event.target.value }))}
            >
              <option value="">Select input device</option>
              {deviceOptions(inputDevicesQuery.data)}
            </select>
          </div>
          <div>
            <Label htmlFor="sg_output_device">Output device</Label>
            <select
              id="sg_output_device"
              className="flex h-9 w-full rounded-md border border-input bg-transparent px-3 py-1 text-base shadow-sm transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              value={config.sg_output_device}
              onChange={(event) => setConfig((prev) => ({ ...prev, sg_output_device: event.target.value }))}
            >
              <option value="">Select output device</option>
              {deviceOptions(outputDevicesQuery.data)}
            </select>
          </div>
        </div>

        <div className="space-y-4 rounded-2xl bg-slate-900/80 p-4 ring-1 ring-slate-700/70">
          <div>
            <Label htmlFor="pitch">Pitch</Label>
            <Input
              id="pitch"
              type="number"
              value={config.pitch}
              onChange={(event) => setConfig((prev) => ({ ...prev, pitch: Number(event.target.value) }))}
            />
          </div>
          <div>
            <Label htmlFor="formant">Formant</Label>
            <Input
              id="formant"
              type="number"
              step="0.1"
              value={config.formant}
              onChange={(event) => setConfig((prev) => ({ ...prev, formant: Number(event.target.value) }))}
            />
          </div>
          <div>
            <Label htmlFor="threhold">Threshold</Label>
            <Input
              id="threhold"
              type="number"
              value={config.threhold}
              onChange={(event) => setConfig((prev) => ({ ...prev, threhold: Number(event.target.value) }))}
            />
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <Label htmlFor="index_rate">Index rate</Label>
              <Input
                id="index_rate"
                type="number"
                step="0.1"
                value={config.index_rate}
                onChange={(event) => setConfig((prev) => ({ ...prev, index_rate: Number(event.target.value) }))}
              />
            </div>
            <div>
              <Label htmlFor="n_cpu">CPU workers</Label>
              <Input
                id="n_cpu"
                type="number"
                value={config.n_cpu}
                onChange={(event) => setConfig((prev) => ({ ...prev, n_cpu: Number(event.target.value) }))}
              />
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="flex items-center gap-2">
              <input
                id="I_noise_reduce"
                type="checkbox"
                checked={config.I_noise_reduce}
                onChange={(event) => setConfig((prev) => ({ ...prev, I_noise_reduce: event.target.checked }))}
                className="h-4 w-4 rounded border-slate-500 bg-slate-800 text-cyan-500 focus:ring-cyan-400"
              />
              <Label htmlFor="I_noise_reduce">Input noise reduction</Label>
            </div>
            <div className="flex items-center gap-2">
              <input
                id="O_noise_reduce"
                type="checkbox"
                checked={config.O_noise_reduce}
                onChange={(event) => setConfig((prev) => ({ ...prev, O_noise_reduce: event.target.checked }))}
                className="h-4 w-4 rounded border-slate-500 bg-slate-800 text-cyan-500 focus:ring-cyan-400"
              />
              <Label htmlFor="O_noise_reduce">Output noise reduction</Label>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-3">
        <Button
          type="button"
          variant="default"
          onClick={() => startMutation.mutate()}
          disabled={startMutation.isPending || configMutation.isPending}
        >
          Start Conversion
        </Button>
        <Button
          type="button"
          variant="destructive"
          onClick={() => stopMutation.mutate()}
          disabled={stopMutation.isPending}
        >
          Stop Conversion
        </Button>
        <p className="text-sm text-slate-400">{message ?? "Ready to connect to backend."}</p>
      </div>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <div className="rounded-2xl bg-slate-900/70 p-4 ring-1 ring-slate-700/70">
          <p className="text-sm text-slate-400">Input devices</p>
          <div className="mt-2 text-sm text-slate-100">
            {inputDevicesQuery.isLoading ? "Loading..." : inputDevicesQuery.data?.join("\n") || "No input devices found."}
          </div>
        </div>
        <div className="rounded-2xl bg-slate-900/70 p-4 ring-1 ring-slate-700/70">
          <p className="text-sm text-slate-400">Output devices</p>
          <div className="mt-2 text-sm text-slate-100">
            {outputDevicesQuery.isLoading ? "Loading..." : outputDevicesQuery.data?.join("\n") || "No output devices found."}
          </div>
        </div>
      </div>
    </section>
  );
}
