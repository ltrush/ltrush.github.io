---
title: The Bull
description: A robot that follows you around, but only if you’re holding something red.
image: /images/bull_robot.png
alt: Illustration of a matador waving a red cape at a wheeled robot with a bull’s head
start: 2025-11
end: 2025-12
hideHero: true
tech: Python, ROS 2, OpenCV, OAK-D Pro
links:
  - label: Report
    url: https://docs.google.com/document/d/1lZx-MeNmgDfH1diibvZOjp3YgBB2NSjgP7vuyqTM64M/edit?usp=sharing
---

{% youtube "BJtE8CXVEb0", "The Bull robot following a person holding a red cloth", "The robot only follows when the red cloth is in frame." %}

The Bull is an autonomous mobile robot. It finds people with a neural network, checks whether they're holding something red, and drives toward them.

## Try it

{% game "bull" %}

## How it works

Finding people
: An OAK-D Pro camera runs the neural network onboard and uses stereo depth to work out each person's position in 3D.

Checking for red
: OpenCV converts the frame to HSV and measures how much of it is red. Anything over 10% counts.

Passing targets along
: A ROS 2 node keeps detections above 65% confidence and publishes them to a topic called `/matador`.

Driving
: `tf2` converts the position into the robot's own frame, and a proportional controller turns distance and heading error into velocity commands.

## What I did

- Integrated the camera with ROS 2 and wrote the logic for tracking people
- Wrote the coordinate transforms and turned 3D positions into velocity commands
- Built the red detection and tuned its thresholds
- Tuned the controller, including velocity limits and deadzones to keep it stable

## What I'd improve

- Train a model that recognizes partial views of people, like legs, since the camera sits low to the ground
- Add obstacle avoidance with LiDAR and path planning. Right now it assumes the path is clear.
- Look for red near the detected person instead of across the whole frame
