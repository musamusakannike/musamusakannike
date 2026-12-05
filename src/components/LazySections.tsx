"use client";

import dynamic from "next/dynamic";

export const LazyAbout = dynamic(() => import("./About"));
export const LazyProjects = dynamic(() => import("./Projects"));
export const LazyExperience = dynamic(() => import("./Experience"));
export const LazyTestimonials = dynamic(() => import("./Testimonials"));
export const LazyCTA = dynamic(() => import("./CTA"));
export const LazyFooter = dynamic(() => import("./Footer"));
