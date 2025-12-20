# SSE Demo - Server-Sent Events avec React et ASP.NET Core

Démonstration minimaliste de Server-Sent Events (SSE) pour illustrer le temps réel simple, sans la complexité de SignalR.

## Prérequis

- **.NET 8 SDK** (ou supérieur)
- **Node.js** 18+ et **npm**

Vérifiez les installations :
```bash
dotnet --version
node --version
npm --version
```

## Structure du projet

```
.
├── server/          # Backend ASP.NET Core Minimal API
└── web/             # Frontend React + TypeScript (Vite)
```

## Lancement

### 1. Backend (Terminal 1)

```bash
cd server
dotnet run
```

Le serveur démarre sur **http://localhost:5000**

Endpoints disponibles :
- `GET /api/events` - Stream SSE avec events toutes les 2s et heartbeat toutes les 15s
- `GET /api/health` - Health check simple

### 2. Frontend (Terminal 2)

```bash
cd web
npm install
npm run dev
```

L'application démarre sur **http://localhost:5173**

**Note :** Pour prévisualiser la version de production, utilisez :
```bash
npm run build    # Compile le projet
npm run preview  # Lance le serveur de prévisualisation
```

## Utilisation

1. Ouvrez votre navigateur sur **http://localhost:5173**
2. Cliquez sur le bouton **"Connect"** pour démarrer la réception des events
3. Les messages s'affichent en temps réel dans la liste (50 derniers maximum)
4. Le compteur d'événements s'incrémente à chaque réception
5. Cliquez sur **"Disconnect"** pour arrêter la connexion

## Explication rapide : SSE

**Server-Sent Events (SSE)** permet au serveur d'envoyer des données au client via une connexion HTTP persistante, dans un seul sens (serveur → client).

### Caractéristiques

- **Simple** : Utilise HTTP standard, pas de protocole custom
- **Reconnexion automatique** : `EventSource` gère la reconnexion en cas de perte de connexion
- **Unidirectionnel** : Serveur vers client uniquement (contrairement à WebSocket)
- **Format texte** : Events au format texte structuré

### Format SSE

Chaque event suit ce format :
```
event: message
id: 1
data: {"type":"tick","value":1,"at":"2024-01-01T12:00:00Z"}

```

- `event:` : Type d'event (optionnel, "message" par défaut)
- `id:` : Identifiant unique pour la reconnexion
- `data:` : Contenu JSON de l'event
- Ligne vide `\n\n` : Séparateur entre events

### Heartbeat

Le serveur envoie un heartbeat (commentaire SSE) toutes les 15 secondes pour maintenir la connexion active :
```
: heartbeat 2024-01-01T12:00:00Z

```

### Flush obligatoire

Après chaque écriture, le serveur doit appeler `FlushAsync()` pour forcer l'envoi immédiat des données au client, sans attendre le buffer.

## Quand utiliser SSE vs SignalR/WebSocket ?

**SSE est idéal quand :**
- Communication unidirectionnelle (serveur → client)
- Besoin de simplicité et compatibilité HTTP
- Pas besoin de communication bidirectionnelle temps réel

**SignalR/WebSocket est préférable quand :**
- Communication bidirectionnelle nécessaire
- Besoin de fonctionnalités avancées (hubs, groupes, etc.)
- Latence ultra-faible requise

## Architecture

```
┌─────────────┐         HTTP GET /api/events         ┌─────────────┐
│   Client    │ ────────────────────────────────────> │   Serveur   │
│  (React)    │                                       │ (ASP.NET)   │
│             │ <──────────────────────────────────── │             │
│ EventSource │      text/event-stream (SSE)         │  Stream     │
└─────────────┘                                       └─────────────┘
```

## Notes techniques

- **CORS** : Configuré pour autoriser `http://localhost:5173`
- **Cancellation** : Utilise `ctx.RequestAborted` pour arrêter proprement le stream
- **Heartbeat** : Maintient la connexion active et permet de détecter les déconnexions
- **Limite messages** : Frontend conserve les 50 derniers messages pour éviter la surcharge mémoire

