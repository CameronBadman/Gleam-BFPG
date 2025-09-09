# What is OTP and the BEAM VM?

<div class="text-center mb-6">

## The Most Battle-Tested Concurrent Runtime Ever Built

</div>

<div class="grid grid-cols-2 gap-8">

<div>

## **BEAM VM Features**
- **Millions of lightweight processes** (not OS threads)
- **Preemptive scheduling** with fair allocation
- **Isolated process memory** (no shared state)
- **Hot code swapping** for zero-downtime updates
- **Built for 99.9999999% uptime** (Nine 9s!)

**Powers**: WhatsApp (2B users), Discord (150M+), Pinterest, Klarna

</div>

<div>

## **OTP (Open Telecom Platform)**
- **GenServer**: Stateful server processes
- **Supervisor**: Fault tolerance through process trees
- **Application**: Grouped, managed services
- **gen_statem**: Type-safe state machines
- **Registry**: Process discovery and routing

**The secret sauce**: "Let it crash" + supervision

</div>

</div>

---

# BEAM VM: The Actor Model Architecture

```mermaid
graph TD
    subgraph schedulers ["BEAM VM Schedulers"]
        S1["<b>Scheduler 1</b><br/>(CPU Core 1)"]
        S2["<b>Scheduler 2</b><br/>(CPU Core 2)"]
        S3["<b>Scheduler 3</b><br/>(CPU Core 3)"]
    end
    
    subgraph processpool ["Process Pool - Millions of Lightweight Actors"]
        subgraph active ["Active Processes"]
            P1["<b>Process 1</b>"]
            P2["<b>Process 2</b>"]
            P3["<b>Process 3</b>"]
        end
        
        subgraph more ["More Processes"]
            P4["<b>Process 4</b>"]
            P5["<b>Process 5</b>"]
        end
        
        subgraph workers ["Workers"]
            W1["<b>Worker 1</b>"]
            W2["<b>Worker 2</b>"]
            W3["<b>Worker 3</b>"]
        end
    end
    
    schedulers --- processpool
    
    %% Scheduler assignments
    S3 -.-> P1
    S1 -.-> W1
    S1 -.-> W2
    S1 -.-> W3
    S1 -.-> P4
    S2 -.-> P5
    S2 -.-> P2
    S3 -.-> P3
    
    %% Message flow
    P1 --> P3
    W1 --> P5
    W2 --> P5
    W3 --> P5
    P4 --> P5
    P2 --> P3
    P5 --> P3
    
    style schedulers fill:#1e293b,stroke:#000000,stroke-width:4px,color:#ffffff
    style processpool fill:#0f172a,stroke:#000000,stroke-width:4px,color:#ffffff
    style active fill:#334155,stroke:#000000,stroke-width:3px,color:#ffffff
    style more fill:#334155,stroke:#000000,stroke-width:3px,color:#ffffff
    style workers fill:#334155,stroke:#000000,stroke-width:2px,color:#ffffff
    
    style S1 fill:#3b82f6,stroke:#1e40af,stroke-width:4px,color:#ffffff
    style S2 fill:#3b82f6,stroke:#1e40af,stroke-width:4px,color:#ffffff
    style S3 fill:#3b82f6,stroke:#1e40af,stroke-width:4px,color:#ffffff
    
    style P1 fill:#ffffff,stroke:#1e40af,stroke-width:4px,color:#000000
    style P2 fill:#ffffff,stroke:#059669,stroke-width:4px,color:#000000
    style P3 fill:#ffffff,stroke:#0FFF00, stroke-width:4px,color:#000000
    style P4 fill:#ffffff,stroke:#7c3aed,stroke-width:4px,color:#000000
    style P5 fill:#ffffff,stroke:#FFFF00,stroke-width:4px,color:#000000
    
    style W1 fill:#ffffff,stroke:#059669,stroke-width:4px,color:#000000
    style W2 fill:#ffffff,stroke:#059669,stroke-width:4px,color:#000000
    style W3 fill:#ffffff,stroke:#059669,stroke-width:4px,color:#000000
    
    %% Line styling - scheduler assignments (dotted, black)
    linkStyle 1 stroke:#ffffff,stroke-width:1px,stroke-dasharray:8 8
    linkStyle 2 stroke:#ffffff,stroke-width:1px,stroke-dasharray:8 8
    linkStyle 3 stroke:#ffffff,stroke-width:1px,stroke-dasharray:8 8
    linkStyle 4 stroke:#ffffff,stroke-width:1px,stroke-dasharray:8 8
    linkStyle 5 stroke:#ffffff,stroke-width:1px,stroke-dasharray:8 8
    linkStyle 6 stroke:#ffffff,stroke-width:1px,stroke-dasharray:8 8
    linkStyle 7 stroke:#ffffff,stroke-width:1px,stroke-dasharray:8 8
    linkStyle 8 stroke:#ffffff,stroke-width:1px,stroke-dasharray:8 8
    
    linkStyle 9 stroke:#008000,stroke-width:5px
    linkStyle 10 stroke:#008000,stroke-width:5px
    linkStyle 11 stroke:#008000,stroke-width:5px
    linkStyle 12 stroke:#008000,stroke-width:5px
    linkStyle 13 stroke:#008000,stroke-width:5px
    linkStyle 14 stroke:#008000,stroke-width:5px
    linkStyle 15 stroke:#008000,stroke-width:5px
```

<div class="grid grid-cols-2 gap-1 mt-1 text-xs">

<div class="text-center">

**Dotted lines**: Scheduler work assignment

</div>

<div class="text-center">

**Solid arrows**: Message passing between processes

</div>

</div>

<div class="text-center mt-2 text-sm font-semibold text-blue-600">

**Key Insight**: Each process failure is isolated → System remains stable

</div>



---

# BEAM VM: The Actor Model Architecture

```mermaid
graph TD
    subgraph schedulers ["BEAM VM Schedulers"]
        S1["<b>Scheduler 1</b><br/>(CPU Core 1)"]
        S2["<b>Scheduler 2</b><br/>(CPU Core 2)"]
        S3["<b>Scheduler 3</b><br/>(CPU Core 3)"]
    end
    
    subgraph processpool ["Process Pool - Millions of Lightweight Actors"]
        subgraph active ["Active Processes"]
            P1["<b>Process 1</b>"]
            P2["<b>Process 2</b>"]
            P3["<b>Process 3</b>"]
        end
        
        subgraph more ["More Processes"]
            P4["<b>Process 4</b>"]
            P5["<b>Process 5</b>"]
        end
        
        subgraph workers ["Workers"]
            W1["<b>Worker 1</b>"]
            W2["<b>Worker 2</b>"]
            W3["<b>Worker 3</b>"]
        end
    end
    
    schedulers --- processpool
    
    %% Scheduler assignments
    S3 -.-> P1
    S1 -.-> W1
    S1 -.-> W2
    S1 -.-> W3
    S1 -.-> P4
    S2 -.-> P5
    S2 -.-> P2
    S3 -.-> P3
    
    %% Message flow
    P1 --> P3
    W1 --> P5
    W2 --> P5
    W3 --> P5
    P4 --> P5
    P2 --> P3
    P5 --> P3
    
    style schedulers fill:#1e293b,stroke:#000000,stroke-width:4px,color:#ffffff
    style processpool fill:#0f172a,stroke:#000000,stroke-width:4px,color:#ffffff
    style active fill:#334155,stroke:#000000,stroke-width:3px,color:#ffffff
    style more fill:#334155,stroke:#000000,stroke-width:3px,color:#ffffff
    style workers fill:#334155,stroke:#000000,stroke-width:2px,color:#ffffff
    
    style S1 fill:#3b82f6,stroke:#1e40af,stroke-width:4px,color:#ffffff
    style S2 fill:#3b82f6,stroke:#1e40af,stroke-width:4px,color:#ffffff
    style S3 fill:#3b82f6,stroke:#1e40af,stroke-width:4px,color:#ffffff
    
    style P1 fill:#ffffff,stroke:#1e40af,stroke-width:4px,color:#000000
    style P2 fill:#ffffff,stroke:#059669,stroke-width:4px,color:#000000
    style P3 fill:#ffffff,stroke:#0FFF00, stroke-width:4px,color:#000000
    style P4 fill:#ffffff,stroke:#7c3aed,stroke-width:4px,color:#000000
    style P5 fill:#ffffff,stroke:#FFFF00,stroke-width:4px,color:#000000
    
    style W1 fill:#ffffff,stroke:#059669,stroke-width:4px,color:#000000
    style W2 fill:#ffffff,stroke:#059669,stroke-width:4px,color:#000000
    style W3 fill:#ffffff,stroke:#059669,stroke-width:4px,color:#000000
    
    %% Line styling - scheduler assignments (dotted, black)
    linkStyle 1 stroke:#ffffff,stroke-width:1px,stroke-dasharray:8 8
    linkStyle 2 stroke:#ffffff,stroke-width:1px,stroke-dasharray:8 8
    linkStyle 3 stroke:#ffffff,stroke-width:1px,stroke-dasharray:8 8
    linkStyle 4 stroke:#ffffff,stroke-width:1px,stroke-dasharray:8 8
    linkStyle 5 stroke:#ffffff,stroke-width:1px,stroke-dasharray:8 8
    linkStyle 6 stroke:#ffffff,stroke-width:1px,stroke-dasharray:8 8
    linkStyle 7 stroke:#ffffff,stroke-width:1px,stroke-dasharray:8 8
    linkStyle 8 stroke:#ffffff,stroke-width:1px,stroke-dasharray:8 8
    
    linkStyle 9 stroke:#008000,stroke-width:5px
    linkStyle 10 stroke:#008000,stroke-width:5px
    linkStyle 11 stroke:#008000,stroke-width:5px
    linkStyle 12 stroke:#008000,stroke-width:5px
    linkStyle 13 stroke:#008000,stroke-width:5px
    linkStyle 14 stroke:#008000,stroke-width:5px
    linkStyle 15 stroke:#008000,stroke-width:5px
```

<div class="grid grid-cols-1 gap-1 mt-1 text-xs">

#### Process 5 seems to have a lot of work 

</div>
