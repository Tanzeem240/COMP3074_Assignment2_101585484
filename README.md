# COMP3074 Assignment 2 – React Native Pay Calculator

**Student:** Tanzeem Shaikh
**Student ID:** 101585484

A React Native (Expo) app that calculates pay, overtime, total pay and tax.

## Features
- Main screen: enter hours worked, hourly rate and tax rate (%)
- Calculates:
    - Hours ≤ 40: pay = hours × rate, overtime = 0
    - Hours > 40: pay = 40 × rate, overtime = (hours − 40) × rate × 1.5
    - Total pay = pay + overtime
    - Tax = pay × tax rate
- Input validation for empty, invalid or negative values
- Navigation drawer (DrawerLayoutAndroid) with Pay Calculator and About items
- About screen with name and student ID, with a button and Android back button to return

## How to run
1. `npm install`
2. Start an Android emulator in Android Studio
3. `npx expo start`
4. Press `a` to open the app on the emulator