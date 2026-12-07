// Transcribed verbatim (names + descriptions) from RTB_M2M_RULES.pdf,
// "CHAPTER 1 – RTB GUIDE". No rules invented or added beyond this source.

export const rtbRules = [
  // ───────────────────────────────────────────────────────────
  // Layer 1: Demand-Side Platform (DSP) / Buyer Layer
  // ───────────────────────────────────────────────────────────
  { id: "RTB-L1-DP-01", guide: "RTB", layerNumber: 1, layer: "Demand-Side Platform (DSP) / Buyer Layer", category: "decision_point", name: "Bid Valuation ROI", description: "Calculate if impression utility justifies the token price.", isHardStop: false },
  { id: "RTB-L1-DP-02", guide: "RTB", layerNumber: 1, layer: "Demand-Side Platform (DSP) / Buyer Layer", category: "decision_point", name: "Floor Price Matching", description: "Decide to bid above the publisher's stated minimum.", isHardStop: false },
  { id: "RTB-L1-DP-03", guide: "RTB", layerNumber: 1, layer: "Demand-Side Platform (DSP) / Buyer Layer", category: "decision_point", name: "Pacing Engine Throttle", description: "Limit spending speed to protect daily campaign budgets.", isHardStop: false },
  { id: "RTB-L1-DP-04", guide: "RTB", layerNumber: 1, layer: "Demand-Side Platform (DSP) / Buyer Layer", category: "decision_point", name: "Counterparty Trust Score", description: "Filter out sellers with poor ad-fraud history.", isHardStop: false },
  { id: "RTB-L1-DP-05", guide: "RTB", layerNumber: 1, layer: "Demand-Side Platform (DSP) / Buyer Layer", category: "decision_point", name: "Routing Path Choice", description: "Choose the most cost-effective blockchain or payment rail.", isHardStop: false },

  { id: "RTB-L1-IC-01", guide: "RTB", layerNumber: 1, layer: "Demand-Side Platform (DSP) / Buyer Layer", category: "internal_checkpoint", name: "Local Balance Ledger", description: "Confirm the buyer's master wallet holds unallocated funds.", isHardStop: false },
  { id: "RTB-L1-IC-02", guide: "RTB", layerNumber: 1, layer: "Demand-Side Platform (DSP) / Buyer Layer", category: "internal_checkpoint", name: "Campaign Allocation Cap", description: "Check if specific campaign budget caps are breached.", isHardStop: false },
  { id: "RTB-L1-IC-03", guide: "RTB", layerNumber: 1, layer: "Demand-Side Platform (DSP) / Buyer Layer", category: "internal_checkpoint", name: "Network Latency Window", description: "Track available milliseconds left in the auction loop.", isHardStop: false },
  { id: "RTB-L1-IC-04", guide: "RTB", layerNumber: 1, layer: "Demand-Side Platform (DSP) / Buyer Layer", category: "internal_checkpoint", name: "Cryptographic Nonce Queue", description: "Retrieve the next unused sequential nonce from memory.", isHardStop: false },
  { id: "RTB-L1-IC-05", guide: "RTB", layerNumber: 1, layer: "Demand-Side Platform (DSP) / Buyer Layer", category: "internal_checkpoint", name: "Hardware Security Status", description: "Ensure the local signing environment remains secure.", isHardStop: false },

  { id: "RTB-L1-VR-01", guide: "RTB", layerNumber: 1, layer: "Demand-Side Platform (DSP) / Buyer Layer", category: "validation_rule", name: "Hard Bid Ceiling", description: "Terminate processing if calculated bids exceed maximum caps.", isHardStop: true, action: "TERMINATE" },
  { id: "RTB-L1-VR-02", guide: "RTB", layerNumber: 1, layer: "Demand-Side Platform (DSP) / Buyer Layer", category: "validation_rule", name: "Token Contract Whitelist", description: "Reject payment requests using unapproved digital assets.", isHardStop: true, action: "REJECT" },
  { id: "RTB-L1-VR-03", guide: "RTB", layerNumber: 1, layer: "Demand-Side Platform (DSP) / Buyer Layer", category: "validation_rule", name: "Chain ID Specification", description: "Match transaction payloads to correct network identifiers.", isHardStop: true, action: "REJECT" },
  { id: "RTB-L1-VR-04", guide: "RTB", layerNumber: 1, layer: "Demand-Side Platform (DSP) / Buyer Layer", category: "validation_rule", name: "Auction Context Anchor", description: "Bind the cryptographic payment signature to specific impression IDs.", isHardStop: true, action: "REJECT" },

  { id: "RTB-L1-MF-01", guide: "RTB", layerNumber: 1, layer: "Demand-Side Platform (DSP) / Buyer Layer", category: "mandatory_field", name: "OpenRTB Schema Compliance", description: "Format bid responses strictly within standardized protocols.", isHardStop: false },
  { id: "RTB-L1-MF-02", guide: "RTB", layerNumber: 1, layer: "Demand-Side Platform (DSP) / Buyer Layer", category: "mandatory_field", name: "Isolated Signing Key", description: "Require private key execution inside secure environments.", isHardStop: false },
  { id: "RTB-L1-MF-03", guide: "RTB", layerNumber: 1, layer: "Demand-Side Platform (DSP) / Buyer Layer", category: "mandatory_field", name: "Cryptographic Engine Activation", description: "Initialize active typed data serialization modules.", isHardStop: false },
  { id: "RTB-L1-MF-04", guide: "RTB", layerNumber: 1, layer: "Demand-Side Platform (DSP) / Buyer Layer", category: "mandatory_field", name: "Bid Expiration Timestamp", description: "Hard-code absolute millisecond-level time-to-live values.", isHardStop: false },

  // ───────────────────────────────────────────────────────────
  // Layer 2: Supply-Side Platform (SSP) & Exchange Layer
  // ───────────────────────────────────────────────────────────
  { id: "RTB-L2-DP-01", guide: "RTB", layerNumber: 2, layer: "Supply-Side Platform (SSP) & Exchange Layer", category: "decision_point", name: "Auction Type Selection", description: "Decide to execute first-price or second-price models.", isHardStop: false },
  { id: "RTB-L2-DP-02", guide: "RTB", layerNumber: 2, layer: "Supply-Side Platform (SSP) & Exchange Layer", category: "decision_point", name: "Dynamic Floor Adjustment", description: "Shift inventory floor pricing based on live volume.", isHardStop: false },
  { id: "RTB-L2-DP-03", guide: "RTB", layerNumber: 2, layer: "Supply-Side Platform (SSP) & Exchange Layer", category: "decision_point", name: "Bid Rejection Priority", description: "Drop bids violating publisher brand safety standards.", isHardStop: false },
  { id: "RTB-L2-DP-04", guide: "RTB", layerNumber: 2, layer: "Supply-Side Platform (SSP) & Exchange Layer", category: "decision_point", name: "Facilitator Routing Node", description: "Select clearing nodes based on current operational speed.", isHardStop: false },
  { id: "RTB-L2-DP-05", guide: "RTB", layerNumber: 2, layer: "Supply-Side Platform (SSP) & Exchange Layer", category: "decision_point", name: "Fraud Mitigation Block", description: "Filter out traffic displaying malicious bot behaviors.", isHardStop: false },

  { id: "RTB-L2-IC-01", guide: "RTB", layerNumber: 2, layer: "Supply-Side Platform (SSP) & Exchange Layer", category: "internal_checkpoint", name: "Auction Timer Deadline", description: "Monitor the hard milestone timeout cap.", isHardStop: false },
  { id: "RTB-L2-IC-02", guide: "RTB", layerNumber: 2, layer: "Supply-Side Platform (SSP) & Exchange Layer", category: "internal_checkpoint", name: "DSP Identity Attestation", description: "Match bidder public keys against authorized registers.", isHardStop: false },
  { id: "RTB-L2-IC-03", guide: "RTB", layerNumber: 2, layer: "Supply-Side Platform (SSP) & Exchange Layer", category: "internal_checkpoint", name: "Publisher Destination Vault", description: "Verify recipient payout wallet is unblocked and active.", isHardStop: false },
  { id: "RTB-L2-IC-04", guide: "RTB", layerNumber: 2, layer: "Supply-Side Platform (SSP) & Exchange Layer", category: "internal_checkpoint", name: "Ad Fraud Telemetry", description: "Scan incoming user data against live bot lists.", isHardStop: false },
  { id: "RTB-L2-IC-05", guide: "RTB", layerNumber: 2, layer: "Supply-Side Platform (SSP) & Exchange Layer", category: "internal_checkpoint", name: "Facilitator Node Latency", description: "Query live ping speeds of the payment processor.", isHardStop: false },

  { id: "RTB-L2-VR-01", guide: "RTB", layerNumber: 2, layer: "Supply-Side Platform (SSP) & Exchange Layer", category: "validation_rule", name: "Floor Constraint Gate", description: "Disqualify bid responses lower than minimum floor prices.", isHardStop: true, action: "DISQUALIFY" },
  { id: "RTB-L2-VR-02", guide: "RTB", layerNumber: 2, layer: "Supply-Side Platform (SSP) & Exchange Layer", category: "validation_rule", name: "Signature Formatting Sanity", description: "Reject payloads with malformed or incomplete strings.", isHardStop: true, action: "REJECT" },
  { id: "RTB-L2-VR-03", guide: "RTB", layerNumber: 2, layer: "Supply-Side Platform (SSP) & Exchange Layer", category: "validation_rule", name: "Duplicate Nonce Check", description: "Ensure incoming nonces have not been spent previously.", isHardStop: true, action: "REJECT" },
  { id: "RTB-L2-VR-04", guide: "RTB", layerNumber: 2, layer: "Supply-Side Platform (SSP) & Exchange Layer", category: "validation_rule", name: "Temporal Window Validity", description: "Drop incoming bids that miss auction deadlines.", isHardStop: true, action: "DROP" },

  { id: "RTB-L2-MF-01", guide: "RTB", layerNumber: 2, layer: "Supply-Side Platform (SSP) & Exchange Layer", category: "mandatory_field", name: "Win Notice Injection", description: "Append the payment signature to the tracking pixel.", isHardStop: false },
  { id: "RTB-L2-MF-02", guide: "RTB", layerNumber: 2, layer: "Supply-Side Platform (SSP) & Exchange Layer", category: "mandatory_field", name: "Publisher Payout Address", description: "Provide verified destination wallet string on-chain.", isHardStop: false },
  { id: "RTB-L2-MF-03", guide: "RTB", layerNumber: 2, layer: "Supply-Side Platform (SSP) & Exchange Layer", category: "mandatory_field", name: "Clearance Price Calculation", description: "Output the final exact clearing price in responses.", isHardStop: false },
  { id: "RTB-L2-MF-04", guide: "RTB", layerNumber: 2, layer: "Supply-Side Platform (SSP) & Exchange Layer", category: "mandatory_field", name: "HTTP Status Engine", description: "Map transaction outcomes directly to web transport layers.", isHardStop: false },

  // ───────────────────────────────────────────────────────────
  // Layer 3: Cryptographic & Protocol Schema Layer
  // ───────────────────────────────────────────────────────────
  { id: "RTB-L3-DP-01", guide: "RTB", layerNumber: 3, layer: "Cryptographic & Protocol Schema Layer", category: "decision_point", name: "Settlement Mode Choice", description: "Stream payments per-impression or aggregate via state channels.", isHardStop: false },

  { id: "RTB-L3-IC-01", guide: "RTB", layerNumber: 3, layer: "Cryptographic & Protocol Schema Layer", category: "internal_checkpoint", name: "Byte Decoding Verification", description: "Convert incoming payment strings to clean JSON formats.", isHardStop: false },
  { id: "RTB-L3-IC-02", guide: "RTB", layerNumber: 3, layer: "Cryptographic & Protocol Schema Layer", category: "internal_checkpoint", name: "Domain Separator Alignment", description: "Verify contract names and versions match precisely across nodes.", isHardStop: false },

  { id: "RTB-L3-VR-01", guide: "RTB", layerNumber: 3, layer: "Cryptographic & Protocol Schema Layer", category: "validation_rule", name: "Parameter Exactness Rule", description: "Match token types, amounts, and recipients to auction records.", isHardStop: true, action: "REJECT" },
  { id: "RTB-L3-VR-02", guide: "RTB", layerNumber: 3, layer: "Cryptographic & Protocol Schema Layer", category: "validation_rule", name: "Clock Sync Variance", description: "Block payloads if device time drifts over one second.", isHardStop: true, action: "BLOCK" },
  { id: "RTB-L3-VR-03", guide: "RTB", layerNumber: 3, layer: "Cryptographic & Protocol Schema Layer", category: "validation_rule", name: "Identity Match Verification", description: "Verify derived public keys match registered DSP identities.", isHardStop: true, action: "REJECT" },

  { id: "RTB-L3-MF-01", guide: "RTB", layerNumber: 3, layer: "Cryptographic & Protocol Schema Layer", category: "mandatory_field", name: "Asset String", description: "Define the target token smart contract address hash.", isHardStop: false },
  { id: "RTB-L3-MF-02", guide: "RTB", layerNumber: 3, layer: "Cryptographic & Protocol Schema Layer", category: "mandatory_field", name: "Network Identifier", description: "Specify the active blockchain name or numeric ID.", isHardStop: false },
  { id: "RTB-L3-MF-03", guide: "RTB", layerNumber: 3, layer: "Cryptographic & Protocol Schema Layer", category: "mandatory_field", name: "Atomic Integer Amount", description: "Represent clearing prices in raw micro-unit integers.", isHardStop: false },
  { id: "RTB-L3-MF-04", guide: "RTB", layerNumber: 3, layer: "Cryptographic & Protocol Schema Layer", category: "mandatory_field", name: "Recipient Wallet Hex", description: "Supply the target seller destination address string.", isHardStop: false },
  { id: "RTB-L3-MF-05", guide: "RTB", layerNumber: 3, layer: "Cryptographic & Protocol Schema Layer", category: "mandatory_field", name: "Unix Epoch Expiration", description: "Set the exact unix timestamp for challenge expiration.", isHardStop: false },
  { id: "RTB-L3-MF-06", guide: "RTB", layerNumber: 3, layer: "Cryptographic & Protocol Schema Layer", category: "mandatory_field", name: "Contextual Tracking ID", description: "Embed the OpenRTB auction identifier into the hash.", isHardStop: false },

  // ───────────────────────────────────────────────────────────
  // Layer 4: Real-Time Settlement Layer (Facilitator)
  // ───────────────────────────────────────────────────────────
  { id: "RTB-L4-DP-01", guide: "RTB", layerNumber: 4, layer: "Real-Time Settlement Layer (Facilitator)", category: "decision_point", name: "Gas Pricing Priority", description: "Adjust network fees dynamically for instant block inclusion.", isHardStop: false },
  { id: "RTB-L4-DP-02", guide: "RTB", layerNumber: 4, layer: "Real-Time Settlement Layer (Facilitator)", category: "decision_point", name: "Mempool Conflict Resolution", description: "Execute rollback protocols if conflicting nonces appear.", isHardStop: false },

  { id: "RTB-L4-IC-01", guide: "RTB", layerNumber: 4, layer: "Real-Time Settlement Layer (Facilitator)", category: "internal_checkpoint", name: "Balance Simulation Matrix", description: "Run virtual contract calls prior to live broadcasting.", isHardStop: false },
  { id: "RTB-L4-IC-02", guide: "RTB", layerNumber: 4, layer: "Real-Time Settlement Layer (Facilitator)", category: "internal_checkpoint", name: "Smart Contract Allowance", description: "Confirm buyer wallets have approved token spending limits.", isHardStop: false },
  { id: "RTB-L4-IC-03", guide: "RTB", layerNumber: 4, layer: "Real-Time Settlement Layer (Facilitator)", category: "internal_checkpoint", name: "State Channel Capacity", description: "Check if active channels hold necessary liquidity deltas.", isHardStop: false },
  { id: "RTB-L4-IC-04", guide: "RTB", layerNumber: 4, layer: "Real-Time Settlement Layer (Facilitator)", category: "internal_checkpoint", name: "Block Inclusion Tracking", description: "Poll blockchain validators for transaction settlement success.", isHardStop: false },

  { id: "RTB-L4-VR-01", guide: "RTB", layerNumber: 4, layer: "Real-Time Settlement Layer (Facilitator)", category: "validation_rule", name: "Reversion Risk Block", description: "Abort execution if node simulations predict contract failures.", isHardStop: true, action: "ABORT" },
  { id: "RTB-L4-VR-02", guide: "RTB", layerNumber: 4, layer: "Real-Time Settlement Layer (Facilitator)", category: "validation_rule", name: "Double Spend Protection", description: "Halt processing if ledger nonces show active spent statuses.", isHardStop: true, action: "HALT" },
  { id: "RTB-L4-VR-03", guide: "RTB", layerNumber: 4, layer: "Real-Time Settlement Layer (Facilitator)", category: "validation_rule", name: "Sponsorship Balance Gate", description: "Drop transactions if pre-funded gas balances hit empty.", isHardStop: true, action: "DROP" },

  { id: "RTB-L4-MF-01", guide: "RTB", layerNumber: 4, layer: "Real-Time Settlement Layer (Facilitator)", category: "mandatory_field", name: "Unique Transaction Hash", description: "Return a permanent 64-character hash string upon finality.", isHardStop: false },
  { id: "RTB-L4-MF-02", guide: "RTB", layerNumber: 4, layer: "Real-Time Settlement Layer (Facilitator)", category: "mandatory_field", name: "Atomic Value Transfer", description: "Debit the buyer and credit the seller simultaneously.", isHardStop: false },
  { id: "RTB-L4-MF-03", guide: "RTB", layerNumber: 4, layer: "Real-Time Settlement Layer (Facilitator)", category: "mandatory_field", name: "Resource Release Trigger", description: "Deliver low-latency webhooks to unlock and render ads.", isHardStop: false },

  // ───────────────────────────────────────────────────────────
  // Layer 5: Network & Connection Infrastructure Layer
  // ───────────────────────────────────────────────────────────
  { id: "RTB-L5-DP-01", guide: "RTB", layerNumber: 5, layer: "Network & Connection Infrastructure Layer", category: "decision_point", name: "Edge Routing Arbitrage", description: "Process auctions at nearest edge nodes or central clouds.", isHardStop: false },
  { id: "RTB-L5-DP-02", guide: "RTB", layerNumber: 5, layer: "Network & Connection Infrastructure Layer", category: "decision_point", name: "Connection Termination Strategy", description: "Prune idle connections immediately to reclaim server memory.", isHardStop: false },

  { id: "RTB-L5-IC-01", guide: "RTB", layerNumber: 5, layer: "Network & Connection Infrastructure Layer", category: "internal_checkpoint", name: "TLS Session Resumption", description: "Verify if client keys exist in the handshake cache.", isHardStop: false },
  { id: "RTB-L5-IC-02", guide: "RTB", layerNumber: 5, layer: "Network & Connection Infrastructure Layer", category: "internal_checkpoint", name: "Keep-Alive Pool Capacity", description: "Track available slots inside high-speed gRPC streams.", isHardStop: false },

  { id: "RTB-L5-VR-01", guide: "RTB", layerNumber: 5, layer: "Network & Connection Infrastructure Layer", category: "validation_rule", name: "Dead Connection Purge", description: "Disconnect sockets displaying round-trip times over 15 milliseconds.", isHardStop: true, action: "DISCONNECT" },
  { id: "RTB-L5-VR-02", guide: "RTB", layerNumber: 5, layer: "Network & Connection Infrastructure Layer", category: "validation_rule", name: "Packet Integrity Gate", description: "Drop payloads containing fragmented or corrupted multiplexing headers.", isHardStop: true, action: "DROP" },

  { id: "RTB-L5-MF-01", guide: "RTB", layerNumber: 5, layer: "Network & Connection Infrastructure Layer", category: "mandatory_field", name: "Persistent Connections", description: "Force persistent gRPC pipelines to bypass TCP slow-starts.", isHardStop: false },
  { id: "RTB-L5-MF-02", guide: "RTB", layerNumber: 5, layer: "Network & Connection Infrastructure Layer", category: "mandatory_field", name: "Timeout Header Injection", description: "Embed aggressive millisecond-level timeouts into packet wrappers.", isHardStop: false },

  // ───────────────────────────────────────────────────────────
  // Layer 6: Data Oracle & Volatility Layer
  // ───────────────────────────────────────────────────────────
  { id: "RTB-L6-DP-01", guide: "RTB", layerNumber: 6, layer: "Data Oracle & Volatility Layer", category: "decision_point", name: "Gas Hedging Trigger", description: "Absorb sudden fee spikes or pass costs to buyers.", isHardStop: false },
  { id: "RTB-L6-DP-02", guide: "RTB", layerNumber: 6, layer: "Data Oracle & Volatility Layer", category: "decision_point", name: "FX Slippage Tolerance", description: "Set maximum variance limits between bid currency and token asset.", isHardStop: false },

  { id: "RTB-L6-IC-01", guide: "RTB", layerNumber: 6, layer: "Data Oracle & Volatility Layer", category: "internal_checkpoint", name: "Gas Price Feed Update", description: "Monitor real-time base fees directly from block mempools.", isHardStop: false },
  { id: "RTB-L6-IC-02", guide: "RTB", layerNumber: 6, layer: "Data Oracle & Volatility Layer", category: "internal_checkpoint", name: "FX Oracle Freshness", description: "Ensure exchange rate tickers have updated within 60 seconds.", isHardStop: false },

  { id: "RTB-L6-VR-01", guide: "RTB", layerNumber: 6, layer: "Data Oracle & Volatility Layer", category: "validation_rule", name: "Negative Margin Block", description: "Abort if network gas fees swallow auction profit margins.", isHardStop: true, action: "ABORT" },
  { id: "RTB-L6-VR-02", guide: "RTB", layerNumber: 6, layer: "Data Oracle & Volatility Layer", category: "validation_rule", name: "Stale Oracle Drop", description: "Reject simulations using price feeds older than two minutes.", isHardStop: true, action: "REJECT" },

  { id: "RTB-L6-MF-01", guide: "RTB", layerNumber: 6, layer: "Data Oracle & Volatility Layer", category: "mandatory_field", name: "Redundant Oracle Array", description: "Connect multiple decentralized feeds to eliminate downtime risks.", isHardStop: false },
  { id: "RTB-L6-MF-02", guide: "RTB", layerNumber: 6, layer: "Data Oracle & Volatility Layer", category: "mandatory_field", name: "Gas Price Cap Buffer", description: "Code rigid execution limits inside smart contract calls.", isHardStop: false },

  // ───────────────────────────────────────────────────────────
  // Layer 7: Regulatory, Compliance & Identity Layer
  // ───────────────────────────────────────────────────────────
  { id: "RTB-L7-DP-01", guide: "RTB", layerNumber: 7, layer: "Regulatory, Compliance & Identity Layer", category: "decision_point", name: "Sanction Block Strategy", description: "Choose to freeze offending node wallets or drop traffic.", isHardStop: false },
  { id: "RTB-L7-DP-02", guide: "RTB", layerNumber: 7, layer: "Regulatory, Compliance & Identity Layer", category: "decision_point", name: "Privacy Mode Choice", description: "Obfuscate user identity details to meet legal specifications.", isHardStop: false },

  { id: "RTB-L7-IC-01", guide: "RTB", layerNumber: 7, layer: "Regulatory, Compliance & Identity Layer", category: "internal_checkpoint", name: "Sanctions List Scan", description: "Cross-reference active wallet hashes against international blocklists.", isHardStop: false },
  { id: "RTB-L7-IC-02", guide: "RTB", layerNumber: 7, layer: "Regulatory, Compliance & Identity Layer", category: "internal_checkpoint", name: "Supply Chain Attestation", description: "Match public keys with root domain registry lists.", isHardStop: false },

  { id: "RTB-L7-VR-01", guide: "RTB", layerNumber: 7, layer: "Regulatory, Compliance & Identity Layer", category: "validation_rule", name: "Compliance Verification Rule", description: "Drop requests if counterparty wallets lack valid credentials.", isHardStop: true, action: "DROP" },
  { id: "RTB-L7-VR-02", guide: "RTB", layerNumber: 7, layer: "Regulatory, Compliance & Identity Layer", category: "validation_rule", name: "Supply Chain Validation", description: "Verify signed custody chains align with declared reseller statuses.", isHardStop: true, action: "REJECT" },

  { id: "RTB-L7-MF-01", guide: "RTB", layerNumber: 7, layer: "Regulatory, Compliance & Identity Layer", category: "mandatory_field", name: "Verified Wallet ID", description: "Broadcast active, signed corporate identity tokens every request.", isHardStop: false },
  { id: "RTB-L7-MF-02", guide: "RTB", layerNumber: 7, layer: "Regulatory, Compliance & Identity Layer", category: "mandatory_field", name: "Consent String Token", description: "Inject complete, legal user privacy strings into payloads.", isHardStop: false },

  // ───────────────────────────────────────────────────────────
  // Layer 8: Post-Bid Attribution & Fraud Layer
  // ───────────────────────────────────────────────────────────
  { id: "RTB-L8-DP-01", guide: "RTB", layerNumber: 8, layer: "Post-Bid Attribution & Fraud Layer", category: "decision_point", name: "Escrow Release Multiplier", description: "Hold funds until third-party viewability proofs arrive.", isHardStop: false },
  { id: "RTB-L8-DP-02", guide: "RTB", layerNumber: 8, layer: "Post-Bid Attribution & Fraud Layer", category: "decision_point", name: "Clawback Execution", description: "Apply financial network penalties if fraud is detected later.", isHardStop: false },

  { id: "RTB-L8-IC-01", guide: "RTB", layerNumber: 8, layer: "Post-Bid Attribution & Fraud Layer", category: "internal_checkpoint", name: "Invalid Traffic Scan", description: "Route incoming signatures through ad-fraud detection engines.", isHardStop: false },
  { id: "RTB-L8-IC-02", guide: "RTB", layerNumber: 8, layer: "Post-Bid Attribution & Fraud Layer", category: "internal_checkpoint", name: "Viewability Metric Check", description: "Confirm ad assets met viewability duration constraints.", isHardStop: false },

  { id: "RTB-L8-VR-01", guide: "RTB", layerNumber: 8, layer: "Post-Bid Attribution & Fraud Layer", category: "validation_rule", name: "Bot Activity Disqualification", description: "Cancel transactions if traffic data matches automated device profiles.", isHardStop: true, action: "CANCEL" },
  { id: "RTB-L8-VR-02", guide: "RTB", layerNumber: 8, layer: "Post-Bid Attribution & Fraud Layer", category: "validation_rule", name: "Mismatched Domain Gate", description: "Block payments if ad renderings happen on wrong URLs.", isHardStop: true, action: "BLOCK" },

  { id: "RTB-L8-MF-01", guide: "RTB", layerNumber: 8, layer: "Post-Bid Attribution & Fraud Layer", category: "mandatory_field", name: "Cryptographic Tracking Tag", description: "Return encrypted VAST/VPAID tags signing target events.", isHardStop: false },
  { id: "RTB-L8-MF-02", guide: "RTB", layerNumber: 8, layer: "Post-Bid Attribution & Fraud Layer", category: "mandatory_field", name: "Independent Attestation", description: "Require verified third-party signatures to unlock escrowed funds.", isHardStop: false },

  // ───────────────────────────────────────────────────────────
  // Layer 9: Reconciliation & Dispute Layer
  // ───────────────────────────────────────────────────────────
  { id: "RTB-L9-DP-01", guide: "RTB", layerNumber: 9, layer: "Reconciliation & Dispute Layer", category: "decision_point", name: "Discrepancy Buffer Setting", description: "Define maximum ledger drift limits before pausing traffic.", isHardStop: false },
  { id: "RTB-L9-DP-02", guide: "RTB", layerNumber: 9, layer: "Reconciliation & Dispute Layer", category: "decision_point", name: "Pruning Schedule Choice", description: "Set automated times to clear spent nonces from cache.", isHardStop: false },

  { id: "RTB-L9-IC-01", guide: "RTB", layerNumber: 9, layer: "Reconciliation & Dispute Layer", category: "internal_checkpoint", name: "State Ledger Audit", description: "Match out-of-band server database logs against on-chain events.", isHardStop: false },
  { id: "RTB-L9-IC-02", guide: "RTB", layerNumber: 9, layer: "Reconciliation & Dispute Layer", category: "internal_checkpoint", name: "Unsettled Escrow Sweep", description: "Audit expiring funds trapped inside incomplete escrow cycles.", isHardStop: false },

  { id: "RTB-L9-VR-01", guide: "RTB", layerNumber: 9, layer: "Reconciliation & Dispute Layer", category: "validation_rule", name: "Balance Drift Freeze", description: "Lock trading accounts if local balances mismatch block ledgers.", isHardStop: true, action: "LOCK" },
  { id: "RTB-L9-VR-02", guide: "RTB", layerNumber: 9, layer: "Reconciliation & Dispute Layer", category: "validation_rule", name: "Replay Attack Quarantine", description: "Isolate any signature present in past transaction records.", isHardStop: true, action: "QUARANTINE" },

  { id: "RTB-L9-MF-01", guide: "RTB", layerNumber: 9, layer: "Reconciliation & Dispute Layer", category: "mandatory_field", name: "Automated Reconciliation Script", description: "Deploy scripts cross-referencing all database layers hourly.", isHardStop: false },
  { id: "RTB-L9-MF-02", guide: "RTB", layerNumber: 9, layer: "Reconciliation & Dispute Layer", category: "mandatory_field", name: "Cryptographic Receipts", description: "Output unalterable, signed receipts upon every closed transaction.", isHardStop: false },
];

export const rtbLayers = [
  "Demand-Side Platform (DSP) / Buyer Layer",
  "Supply-Side Platform (SSP) & Exchange Layer",
  "Cryptographic & Protocol Schema Layer",
  "Real-Time Settlement Layer (Facilitator)",
  "Network & Connection Infrastructure Layer",
  "Data Oracle & Volatility Layer",
  "Regulatory, Compliance & Identity Layer",
  "Post-Bid Attribution & Fraud Layer",
  "Reconciliation & Dispute Layer",
];
