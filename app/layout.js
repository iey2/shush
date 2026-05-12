import { Syne, DM_Sans } from 'next/font/google'
import './globals.css'

const syne = Syne({
    subsets: ['latin'],
    weight: ['400', '700', '800'],
    variable: '--font-syne',
})

const dmSans = DM_Sans({
    subsets: ['latin'],
    weight: ['400', '500'],
    variable: '--font-dm-sans',
})

export default function RootLayout({ children }) {
    return (
        <html lang="en" className={`${syne.variable} ${dmSans.variable}`}>
            <body>{children}</body>
        </html>
    )
}