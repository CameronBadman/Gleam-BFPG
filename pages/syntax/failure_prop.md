#### Failure Propagation - One bad message can cascade through your entire system:


```mermaid
graph TD
    subgraph schedulers ["BEAM VM Schedulers"]
        S1["<b>Scheduler 1</b><br/>(CPU Core 1)"]
        S2["<b>Scheduler 2</b><br/>(CPU Core 2)"]
        S3["<b>Scheduler 3</b><br/>(CPU Core 3)"]
    end
    
    subgraph processpool ["Process Pool - Type Safety Violations Everywhere"]
        subgraph active ["Active Processes"]
            P1["<b>Process 1</b>"]
            P2["<b>Process 2</b>"]
            P3["<b>Process 3</b><br/>⏰ WAITING"]
        end
        
        subgraph more ["More Processes"]
            P4["<b>Process 4</b>"]
            P5["<b>Process 5</b><br/>💥 CRASHED<br/>🔄 RESTARTING"]
        end
        
        subgraph workers ["Workers"]
            W1["<b>Worker 1</b><br/>📤 Wrong format"]
            W2["<b>Worker 2</b><br/>📤 Normal"]
            W3["<b>Worker 3</b><br/>📤 Normal"]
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
    
    %% Message flow - showing the cascade
    P1 --> P3
    W1 -.-> P5
    W2 -.-> P5
    W3 -.-> P5
    P4 --> P5
    P2 --> P3
    P5 -.-> P3
    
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
    style P3 fill:#ffeb3b,stroke:#f57c00,stroke-width:4px,color:#000000
    style P4 fill:#ffffff,stroke:#7c3aed,stroke-width:4px,color:#000000
    style P5 fill:#ff5722,stroke:#d32f2f,stroke-width:4px,color:#ffffff
    
    style W1 fill:#ff5722,stroke:#d32f2f,stroke-width:4px,color:#ffffff
    style W2 fill:#ffffff,stroke:#059669,stroke-width:4px,color:#000000
    style W3 fill:#ffffff,stroke:#059669,stroke-width:4px,color:#000000
    
    %% Line styling - scheduler assignments (dotted, white)
    linkStyle 1 stroke:#ffffff,stroke-width:1px,stroke-dasharray:8 8
    linkStyle 2 stroke:#ffffff,stroke-width:1px,stroke-dasharray:8 8
    linkStyle 3 stroke:#ffffff,stroke-width:1px,stroke-dasharray:8 8
    linkStyle 4 stroke:#ffffff,stroke-width:1px,stroke-dasharray:8 8
    linkStyle 5 stroke:#ffffff,stroke-width:1px,stroke-dasharray:8 8
    linkStyle 6 stroke:#ffffff,stroke-width:1px,stroke-dasharray:8 8
    linkStyle 7 stroke:#ffffff,stroke-width:1px,stroke-dasharray:8 8
    linkStyle 8 stroke:#ffffff,stroke-width:1px,stroke-dasharray:8 8
    
    %% Message flow styling
    linkStyle 9 stroke:#008000,stroke-width:5px
    linkStyle 10 stroke:#ff0000,stroke-width:5px,stroke-dasharray:10 5
    linkStyle 11 stroke:#ff0000,stroke-width:5px,stroke-dasharray:10 5
    linkStyle 12 stroke:#ff0000,stroke-width:5px,stroke-dasharray:10 5
    linkStyle 13 stroke:#008000,stroke-width:5px
    linkStyle 14 stroke:#008000,stroke-width:5px
    linkStyle 15 stroke:#ff0000,stroke-width:5px,stroke-dasharray:10 5
```

**Worker 1 sends `{:task_done, "worker_1", "ok"}` → Process 5 crashes → System cascade**
