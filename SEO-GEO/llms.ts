import { HOSTNAME } from './routes'

export const llmsContent = `# Strive Space

Strive Space is a web-based fitness tracking application for gym athletes and serious lifters.

## What it does
- Logs workouts with exercises, sets, reps, weight, RPE, rest time, and duration
- Tracks personal records across 6 metrics: max weight, max reps, max volume, max duration, max distance, best time
- Provides monthly analytics: total volume, muscle group distribution, weekly progression trends
- Visualizes training balance across muscle groups via radar charts
- Calculates relative strength (strength-to-weight ratio) and Wilks score
- Supports workout templates for repeatable training programs
- Includes a social feed for connecting with other athletes
- Tracks bodyweight, distance, and duration-based exercises in addition to weighted lifts

## Who it is for
- Gym-goers who want data-driven insight into their training progress
- Intermediate to advanced lifters tracking progressive overload
- Athletes who want to compare strength levels across muscle groups
- People who want a social fitness community alongside their tracking

## Pricing
- Free: 22 workouts per month, current and previous month analytics, basic tracking
- Pro: Unlimited workouts, 12 months of history, workout templates, data export, weekly filters

## Key features by category

### Workout tracking
- Weight and reps exercises (barbell, dumbbell, machine, cable)
- Bodyweight exercises with optional added weight (pull-ups, dips)
- Duration-based holds (plank, dead hang)
- Distance and cardio tracking (running, cycling)
- Cable machine plate-to-kg conversion built in
- RPE tracking per set
- Drop sets and warm-up set types

### Analytics
- Monthly volume by muscle group
- Submuscle breakdown (e.g. upper chest vs lower chest)
- Weekly volume trend with percentage change
- Volume progression chart over time
- Top exercises by volume
- Strength-to-weight ratio per muscle group

### Personal records
- Automatic PR detection on workout save
- PR celebration modal on new records
- Historical PR tracking per exercise

### Social
- Follow other athletes
- Fitness community feed
- User profiles with stats

## Tech stack
- React, TypeScript, Vite
- Supabase (database and storage)
- Deployed on Netlify

## URL
${HOSTNAME}

## Contact
Available at ${HOSTNAME}/about-us`