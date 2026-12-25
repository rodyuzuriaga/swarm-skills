---
name: ble-embedded-bridge
description: Engineering patterns for reliable Bluetooth Low Energy (BLE) control over GATT and Advertising on Android and desktop, preventing command queue saturation, thermal spikes, and motor brownouts.
category: embedded
version: 1.0.0
tags: [ble, android, kotlin, rust, embedded, hardware]
---

# Reliable BLE Embedded Control Bridge

Use this skill when building mobile or desktop controllers for Bluetooth Low Energy (BLE) hardware, toys, robotics, or sensors.

## Core Stability Principles

### 1. Single-Slot Latest-State Overwrite (Never FIFO Queues)
Human input events (touch, tilt, joystick) fire at 60 Hz to 120 Hz. Pushing every event into an unbounded FIFO BLE write queue saturates the radio stack, causes multi-second control lag, overheats the host CPU, and triggers GATT 133 disconnects.

Instead, maintain a single atomic `ControlState` slot:
- UI gestures overwrite the latest desired state in O(1) memory with zero allocations.
- A fixed-cadence transmitter loop (typically 30 ms to 50 ms) reads the current state and emits one packet only if the previous write completed or the write-without-response pacing window has elapsed.

### 2. Neutral-Burst Failsafe on Release or Backgrounding
Hardware receivers expect a keep-alive cadence and can stay latched if a stop frame is dropped over the shared 2.4 GHz band.
- Whenever controls return to neutral, focus is lost, or the app moves to the background, emit a short deterministic burst (3 to 5 frames spaced 25 ms apart) of neutral/stop packets before idling.

### 3. Hardware Power-Budget Protection
Small battery-powered RC vehicles and microcontrollers can brown out and reboot when drive and steering motors peak simultaneously at 100% duty cycle.
- Match the physical receiver's native input semantics (discrete vs proportional).
- Implement soft-start or brownout-safe duty capping when both axes are driven concurrently, and automatically re-sync the link if a receiver reboots.

### 4. Isolate Protocol Encoding from Radio Transport
Keep protocol framing (UUIDs, manufacturer company IDs, byte layouts, CRC/checksums, whitening) in a pure, unit-tested module completely decoupled from Android `BluetoothGatt` / `BluetoothLeAdvertiser` callbacks.

## Verification Gate

- Unit test every byte offset, bitmask, and checksum against known captured frames (`btsnoop_hci.log` or reference firmware).
- Stress test rapid alternating inputs for 60+ seconds verifying flat memory, zero queue backlog, and instant neutral stop.
