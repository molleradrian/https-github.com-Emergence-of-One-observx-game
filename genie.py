"""
Aetherium Project Genie World Model Interface (genie.py)
--------------------------------------------------------
Extracted from ObservX Google Colab Research Session (genie_world_sim.py / Google Drive).
Simulates an action-conditioned Genie 3 world model predicting real-time future physical
states and latent vector manifolds based on user actions ("Pan Left", "Zoom In", "Trace Signal")
over the Find My Device / Green Lattice Bluetooth signal propagation network.

Features:
- Action-conditioned autoregressive world state prediction.
- Latent vector manifold extraction.
- Optional live telemetry streaming to Sky Metropolis (http://localhost:3007/api/telemetry/pulse).
- Optional visualization export via matplotlib/pandas.
"""

import time
import random
import json
import os
import sys

try:
    import urllib.request
    HAS_URLLIB = True
except ImportError:
    HAS_URLLIB = False

class GenieWorldModel:
    """
    Mock-up of a Genie 3 World Model Interface.
    Simulates the prediction of future states based on latent inputs.
    """
    def __init__(self, resolution="720p", fps=24, metropolis_url="http://localhost:3007/api/telemetry/pulse"):
        self.resolution = resolution
        self.fps = fps
        self.world_state = "INITIALIZING"
        self.metropolis_url = metropolis_url
        print(f"✅ CONNECTED TO PROJECT GENIE [Simulated Backend]")
        print(f"⚙️  World Model Active: {resolution} @ {fps}fps")

    def dream_world(self, prompt, seed_image=None):
        """
        Takes a prompt and 'dreams' the physics/environment.
        """
        print(f"\n🧠 INGESTING PROMPT: '{prompt}'")
        if seed_image:
            print(f"👁️  SEEING SEED IMAGE: {seed_image} (Latent Encoding...)")

        time.sleep(1.0) # Simulate processing
        self.world_state = "ACTIVE"
        print("🌍 WORLD GENERATED. PHYSICS ENGINE ONLINE.")

    def predict_next_frame(self, action_input):
        """
        Genie 3's core feature: Predicting the next frame based on action.
        """
        outcomes = [
            "Signal Bounce > Node A -> Node B",
            "Occlusion Detected > Simulation Halted",
            "Pathfinding > Velocity Delta +0.5",
            "Lattice Expansion > New Geometry Created"
        ]
        reaction = random.choice(outcomes)
        latent_vector = [round(random.random(), 4) for _ in range(5)]
        
        # Stream telemetry to Sky Metropolis if endpoint is reachable
        self._emit_to_metropolis(action_input, reaction, latent_vector)

        return {
            "frame_id": int(time.time()),
            "action": action_input,
            "world_reaction": reaction,
            "latent_vector": latent_vector
        }

    def _emit_to_metropolis(self, action, reaction, latent_vector):
        if not HAS_URLLIB or not self.metropolis_url:
            return
        try:
            payload = json.dumps({
                "type": "observer_mint",
                "magnitude": round(latent_vector[0] * 100, 1),
                "telemetryData": f"GENIE_ACTION: {action} | REACTION: {reaction} | LATENT_VEC_NORM: {sum(latent_vector):.3f}",
                "source": "Project Genie 3 World Model"
            }).encode("utf-8")
            req = urllib.request.Request(
                self.metropolis_url,
                data=payload,
                headers={"Content-Type": "application/json"}
            )
            with urllib.request.urlopen(req, timeout=1.0) as resp:
                pass
        except Exception:
            # Silent fallback if Metropolis server is not running
            pass


def run_simulation(enable_plot=False, save_plot_path=None):
    # --- SIMULATION: "The Find My Network" ---

    # 1. Initialize the World Model
    genie = GenieWorldModel()

    # 2. Feed it the "Green Lattice" Context
    genie.dream_world(
        prompt="A glowing green neural network representing Bluetooth signals in an urban environment. Physically consistent signal propagation.",
        seed_image="green_lattice_v1.png"
    )

    # 3. Interact with the World (Simulating movement)
    actions = ["Pan Left", "Zoom In", "Trace Signal"]

    simulation_data = [] # Initialize list to store simulation data

    print(f"\n🎮 INTERACTIVE STREAM STARTING...")
    for action in actions:
        print(f" > User Action: {action}")
        time.sleep(0.6)
        state = genie.predict_next_frame(action)
        print(f"   [GENIE PREDICTION]: {state['world_reaction']} | Vector: {state['latent_vector'][0]}...")

        # Capture action and latent_vector
        simulation_data.append({
            "action": action,
            "latent_vector": state['latent_vector'],
            "reaction": state['world_reaction']
        })

    print("\n🔴 STREAM ENDED.")
    print("\nCaptured Simulation Data:")
    print(json.dumps(simulation_data, indent=2))

    # Optional plotting
    if enable_plot or save_plot_path:
        try:
            import matplotlib.pyplot as plt
            import pandas as pd

            df_sim = pd.DataFrame(simulation_data)
            latent_matrix = list(df_sim['latent_vector'])
            num_components = len(latent_matrix[0]) if latent_matrix else 0

            plt.figure(figsize=(10, 6))
            for i in range(num_components):
                component_values = [vector[i] for vector in latent_matrix]
                plt.plot(df_sim['action'], component_values, marker='o', label=f'Component {i+1}')

            plt.title('Genie 3 Latent Vector Components vs. Actions')
            plt.xlabel('User Action')
            plt.ylabel('Value')
            plt.grid(True, linestyle='--', alpha=0.6)
            plt.legend(title='Latent Components')

            if save_plot_path:
                plt.savefig(save_plot_path, dpi=150, bbox_inches='tight')
                print(f"📊 Plot saved to: {save_plot_path}")

            if enable_plot:
                plt.show()
        except ImportError:
            print("Notice: matplotlib or pandas not installed; skipping plot generation.")

    return simulation_data


if __name__ == "__main__":
    save_path = "genie_latent_plot.png" if "--save-plot" in sys.argv else None
    plot_ui = "--plot" in sys.argv
    run_simulation(enable_plot=plot_ui, save_plot_path=save_path)
