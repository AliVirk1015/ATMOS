"use client";

import React from 'react';
import { TextHoverEffect } from './ui/text-hover-effect';
import Link from 'next/link';

const Footer = () => {
    return (
        <footer className="relative w-full overflow-hidden bg-surface-page pt-20">
            <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 px-6 pb-12 sm:flex-row md:px-12 lg:px-20">
                <div className="flex items-center gap-2">
                    <span className="text-sm text-text-subtle">© {new Date().getFullYear()} atomlearn. All rights reserved.</span>
                </div>

                <div className="flex items-center gap-6">
                    <Link href="#" className="text-sm text-text-muted transition-colors hover:text-white">
                        Twitter
                    </Link>
                    <Link href="#" className="text-sm text-text-muted transition-colors hover:text-white">
                        LinkedIn
                    </Link>
                    <Link href="#" className="text-sm text-text-muted transition-colors hover:text-white">
                        GitHub
                    </Link>
                </div>
            </div>

            <div className="flex w-full items-center justify-center border-t border-light px-4 pt-10 pb-8 sm:px-8">
                <div className="flex w-full items-center justify-center h-[10vh] sm:h-[15vh] md:h-[20vh] lg:h-[25vh] max-h-[150px]">
                    <TextHoverEffect text="ATOMLEARN" automatic />
                </div>
            </div>
        </footer>
    );
};

export default Footer;