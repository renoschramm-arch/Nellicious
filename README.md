# Nellicious

Ernährungs-App für gesunde Mahlzeiten, Rezepte, Tages-Tracking und Intervallfasten. Begleiter-App zur Fasten-App Marlenia.

Live: [nellicious.org](https://nellicious.org/)

React + TypeScript + Vite + Tailwind CSS, Backend über Supabase (Postgres + Auth), Hosting über GitHub Pages (Custom Domain).

## Funktionen

- Anmeldung/Registrierung inkl. Passwort-Reset und Kontolöschung
- Tages-Tracking: Mahlzeiten erfassen (manuell, aus Rezepten oder per Barcode-Scan), kcal und Makros im Blick
- Individuelle Tagesziele und Profil
- Umfangreiche Rezeptsammlung mit Suche, Detailansicht, eigenen Rezepten, URL-Import und Teilen; fremde/globale Rezepte lassen sich als private Kopie bearbeiten (Fork-on-Edit)
- Wochenplanung (Planner) und Verlauf/Auswertung
- Intervallfasten-Tracking
- Push-Erinnerungen für Wasser, Fasten, Mahlzeiten und Gewicht (Web-Push, auch bei geschlossener App)
- Feedback direkt aus der App, Neuigkeiten-Seite („Neu in Nellicious“) und Wissensbereich
- Zweisprachig: Deutsch und Englisch
- Light/Dark Mode, Impressum, Datenschutz und Widerruf in der App

Die App ist in der Beta: Grundfunktionen sind kostenlos, Premium (u. a. unbegrenzte Wochenplanung, automatische Menüplanung, Kochmodus, Fasten-Tracking und Auswertungen) lässt sich 14 Tage ohne Zahlungsdaten testen.

## Lokal starten

```bash
npm install
cp .env.example .env   # Werte aus deinem Supabase-Projekt eintragen
npm run dev
```

Weitere Skripte:

```bash
npm run build   # TypeScript-Build (tsc -b) + Vite-Build
npm run lint    # oxlint
npm test        # Smoke-Test gegen den Build in dist/ (vorher npm run build)
npm run preview # Produktions-Build lokal ansehen
```

## Supabase-Projekt einrichten

1. Projekt auf [supabase.com](https://supabase.com) anlegen.
2. Im SQL-Editor des Projekts den Inhalt von [`supabase/schema.sql`](supabase/schema.sql) ausführen — legt Tabellen (`profiles`, `recipes`, `meal_logs`), Row-Level-Security-Policies und ein paar Beispielrezepte an.
3. Die zusätzlichen SQL-Dateien im Ordner [`supabase/`](supabase/) nach Bedarf ausführen (u. a. Rezept-Forking, Rezept-Sharing, Feedback-Tabelle und Push-Benachrichtigungen inkl. Cron/Edge Function).
4. Unter **Project Settings → API** die `Project URL` und den `anon public`-Key kopieren und in `.env` eintragen (siehe `.env.example`).
5. E-Mail-Bestätigung für neue Konten kann unter **Authentication → Providers → Email** je nach Bedarf an- oder ausgeschaltet werden.

## Deployment (GitHub Pages)

Der Workflow [`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) baut die App bei jedem Push auf `main` und deployed sie auf GitHub Pages.

Einmalig einrichten:

1. **Repo Settings → Pages → Source** auf `GitHub Actions` stellen.
2. **Repo Settings → Secrets and variables → Actions** zwei Secrets anlegen: `VITE_SUPABASE_URL` und `VITE_SUPABASE_ANON_KEY` (gleiche Werte wie in `.env`).
3. Nach dem nächsten Push auf `main` ist die App unter `https://nellicious.org/` (Custom Domain, `public/CNAME`) erreichbar.

## Stand & nächste Schritte

Stand: Dezember 2026. Zuletzt umgesetzt wurden u. a. Push-Erinnerungen, Rezept-Bearbeitung per Fork-on-Edit, Feedback und Kontolöschung (September 2026) sowie Custom Domain, PageSpeed-Verbesserungen (Code-Splitting, Font-Preload) und WCAG-AA-Kontrast (Oktober 2026).

Nächste sinnvolle Schritte:

- CI läuft (`.github/workflows/ci.yml`): Build, Lint und Smoke-Test bei jedem Push auf `main` und jedem Pull Request. Als Nächstes wären echte Tests für Login, Mahlzeit loggen und Rezept öffnen sinnvoll.
- Default-Branch des Repos auf `main` umstellen (aktuell noch ein alter Arbeits-Branch), damit neue Arbeit nicht am falschen Branch landet.
- Dependencies und Supabase-Stand nach der Pause seit Oktober 2026 prüfen.
- Feedback aus der App auswerten und daraus die nächste Feature-Priorität ableiten.

## Design

Farb- und Typografiekonzept („Paprika & Basilikum“) ist in `src/index.css` als CSS-Variablen hinterlegt, inkl. Light/Dark Mode. Schriften: Domine (Überschriften), Work Sans (Fließtext/UI), IBM Plex Mono (Zahlen/Nährwerte), selbst gehostet unter `public/fonts`.
