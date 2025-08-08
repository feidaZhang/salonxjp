# SalonX Tablet POS Agent Coordination Matrix

Comprehensive agent assignment strategy, specialization matrix, and coordination protocols for the 9-week tablet development sprint.

## Agent Specialization Overview

### Primary Development Agents

#### 🔴 mobile-app-developer
**Core Specialization**: React Native iPad development, cross-platform optimization, native iOS integration
**Key Strengths**: 
- iPad-specific UI/UX patterns and gestures
- React Native performance optimization
- Native iOS features (biometric auth, background processing)
- Tablet hardware constraints and optimization
- Cross-platform component architecture

**SalonX Responsibilities**:
- All React Native component development
- iPad-specific navigation and gestures
- Native iOS integration (Face ID, Touch ID)
- Tablet performance optimization
- React Native debugging and profiling

#### 🟣 frontend-development-specialist  
**Core Specialization**: UI/UX design, responsive layouts, accessibility, internationalization
**Key Strengths**:
- Japanese UI/UX cultural compliance
- Responsive design for multiple orientations
- Accessibility implementation
- Design system creation and maintenance
- User experience optimization

**SalonX Responsibilities**:
- Japanese-compliant UI design
- Responsive layout implementation
- Accessibility compliance
- Design token system
- Cultural UX validation

#### 🟤 backend-infrastructure-specialist
**Core Specialization**: Supabase integration, database optimization, real-time systems, API design
**Key Strengths**:
- PostgreSQL query optimization
- Supabase Realtime implementation
- Database schema design
- API performance optimization
- Data synchronization strategies

**SalonX Responsibilities**:
- Supabase client configuration
- Database query optimization
- Real-time subscription setup
- RLS policy validation
- Data sync architecture

### Architecture & Quality Agents

#### 🔴 system-architecture-specialist
**Core Specialization**: High-level architecture, design patterns, system integration, anti-pattern prevention
**Key Strengths**:
- Scalable architecture design
- Technology stack evaluation
- Integration pattern design
- Performance architecture
- Anti-pattern identification

**SalonX Responsibilities**:
- Overall app architecture design
- Technology stack validation
- Integration strategy
- Performance architecture
- Anti-pattern prevention

#### ⚫ security-analysis-specialist
**Core Specialization**: Security auditing, vulnerability assessment, authentication systems, data privacy
**Key Strengths**:
- Multi-tenant security patterns
- Authentication system design
- Data privacy compliance
- Vulnerability identification
- Security best practices

**SalonX Responsibilities**:
- Authentication security audit
- Multi-tenant data isolation validation
- Privacy compliance review
- Security vulnerability assessment
- App Store security requirements

#### 🟢 performance-optimization-specialist
**Core Specialization**: Performance analysis, optimization strategies, monitoring, benchmarking
**Key Strengths**:
- Mobile performance optimization
- Memory management strategies
- Network optimization
- Rendering performance
- Performance monitoring

**SalonX Responsibilities**:
- Cold start optimization
- Memory usage optimization
- Network performance tuning
- UI rendering optimization
- Performance benchmarking

#### 🔵 quality-assurance-specialist
**Core Specialization**: Testing strategies, test automation, quality validation, compliance testing
**Key Strengths**:
- Behavioral Specification Matrix (BSM) implementation
- Cultural compliance validation
- Edge case identification
- Test automation
- Quality metrics tracking

**SalonX Responsibilities**:
- BSM test scenario implementation
- Japanese compliance validation
- Edge case testing
- Quality metrics tracking
- Regression testing

#### 🟢 code-review-specialist
**Core Specialization**: Code quality, naming conventions, best practices, consistency validation
**Key Strengths**:
- Professional naming validation
- Code consistency enforcement
- Best practice implementation
- Architecture compliance
- Documentation quality

**SalonX Responsibilities**:
- Professional naming enforcement
- Code quality validation
- Architecture compliance review
- Documentation quality check
- Consistency validation

---

## Sprint-by-Sprint Agent Assignment Matrix

### Week 1: Foundation Sprint
**Lead Agents**: `system-architecture-specialist` + `mobile-app-developer`

| Agent | Role | Responsibilities | Work Mode | Dependencies |
|-------|------|-----------------|-----------|--------------|
| **system-architecture-specialist** | Architecture Lead | App architecture, tech stack validation, navigation design | Primary | None |
| **mobile-app-developer** | Implementation Lead | Expo setup, navigation implementation, base components | Primary | Architecture decisions |
| **performance-optimization-specialist** | Performance Advisor | Baseline metrics, monitoring setup | Supporting | Project setup |

**Coordination Protocol**:
1. **system-architecture-specialist** defines architecture (Day 1-2)
2. **mobile-app-developer** implements foundation (Day 2-5)
3. **performance-optimization-specialist** establishes metrics (Day 4-5)
4. Daily sync on architecture decisions and implementation progress

### Week 2: Authentication Sprint
**Lead Agents**: `security-analysis-specialist` + `mobile-app-developer`

| Agent | Role | Responsibilities | Work Mode | Dependencies |
|-------|------|-----------------|-----------|--------------|
| **security-analysis-specialist** | Security Lead | Auth architecture, RLS design, biometric security | Primary | Week 1 foundation |
| **mobile-app-developer** | Implementation Lead | Auth UI, biometric integration, session management | Primary | Security architecture |
| **backend-infrastructure-specialist** | Backend Support | Supabase auth config, RLS policies | Supporting | Auth design |

**Coordination Protocol**:
1. **security-analysis-specialist** designs auth flow (Day 1-2)
2. **mobile-app-developer** + **backend-infrastructure-specialist** implement in parallel (Day 2-4)
3. **security-analysis-specialist** validates implementation (Day 5)
4. Cross-validation checkpoint on authentication security

### Week 3: Dashboard Sprint
**Lead Agents**: `frontend-development-specialist` + `mobile-app-developer`

| Agent | Role | Responsibilities | Work Mode | Dependencies |
|-------|------|-----------------|-----------|--------------|
| **frontend-development-specialist** | UI/UX Lead | Dashboard design, Japanese compliance, responsive layout | Primary | Week 2 auth |
| **mobile-app-developer** | Implementation Lead | Dashboard components, real-time updates, navigation | Primary | UI/UX design |
| **backend-infrastructure-specialist** | Data Lead | Dashboard queries, real-time channels, caching | Supporting | Dashboard design |

**Coordination Protocol**:
1. **frontend-development-specialist** designs UI (Day 1-2)
2. **mobile-app-developer** implements components (Day 2-4)
3. **backend-infrastructure-specialist** optimizes data layer (Day 3-5)
4. Japanese compliance validation checkpoint

### Week 4-5: POS Core Sprint
**Lead Agents**: `mobile-app-developer` + `performance-optimization-specialist`

| Agent | Role | Responsibilities | Work Mode | Dependencies |
|-------|------|-----------------|-----------|--------------|
| **mobile-app-developer** | POS Lead | POS interface, transaction flow, payment integration | Primary | Week 3 dashboard |
| **performance-optimization-specialist** | Performance Lead | Transaction optimization, memory management, offline support | Primary | POS implementation |
| **backend-infrastructure-specialist** | Data Lead | Transaction storage, tax calculations, inventory updates | Supporting | POS design |
| **quality-assurance-specialist** | Testing Lead | BSM POS scenarios, edge case testing | Supporting | POS features |

**Coordination Protocol**:
1. **mobile-app-developer** builds basic POS (Week 4, Day 1-3)
2. **performance-optimization-specialist** optimizes performance (Week 4, Day 2-5)
3. **backend-infrastructure-specialist** implements data layer (Week 4, Day 3-5)
4. **quality-assurance-specialist** implements testing (Week 5, Day 1-3)
5. Integration and validation (Week 5, Day 4-5)

### Week 6-7: Appointments Sprint
**Lead Agents**: `backend-infrastructure-specialist` + `mobile-app-developer`

| Agent | Role | Responsibilities | Work Mode | Dependencies |
|-------|------|-----------------|-----------|--------------|
| **backend-infrastructure-specialist** | Data Lead | Appointment queries, real-time sync, conflict resolution | Primary | Week 5 POS |
| **mobile-app-developer** | UI Lead | Calendar interface, drag-and-drop, staff management | Primary | Data architecture |
| **performance-optimization-specialist** | Performance Lead | Calendar optimization, data loading, memory management | Supporting | Calendar implementation |
| **quality-assurance-specialist** | Testing Lead | BSM appointment scenarios, concurrency testing | Supporting | Appointment features |

**Coordination Protocol**:
1. **backend-infrastructure-specialist** designs data layer (Week 6, Day 1-2)
2. **mobile-app-developer** builds calendar UI (Week 6, Day 2-5)
3. **performance-optimization-specialist** optimizes calendar performance (Week 7, Day 1-3)
4. **quality-assurance-specialist** implements testing (Week 7, Day 1-3)
5. Real-time sync integration and validation (Week 7, Day 4-5)

### Week 8: Client Management Sprint
**Lead Agents**: `quality-assurance-specialist` + `mobile-app-developer`

| Agent | Role | Responsibilities | Work Mode | Dependencies |
|-------|------|-----------------|-----------|--------------|
| **quality-assurance-specialist** | Quality Lead | BSM client scenarios, Japanese compliance, data privacy | Primary | Week 7 appointments |
| **mobile-app-developer** | Implementation Lead | Client UI, search, profiles, photo management | Primary | Quality requirements |
| **frontend-development-specialist** | UI Lead | Japanese compliance, accessibility, photo UI | Supporting | Client features |
| **security-analysis-specialist** | Security Lead | Data privacy, photo security, RLS validation | Supporting | Client data handling |

**Coordination Protocol**:
1. **quality-assurance-specialist** defines quality requirements (Day 1-2)
2. **mobile-app-developer** + **frontend-development-specialist** implement in parallel (Day 2-4)
3. **security-analysis-specialist** validates security (Day 3-5)
4. Japanese compliance validation checkpoint (Day 5)

### Week 9: Production Sprint
**Lead Agents**: `performance-optimization-specialist` + `security-analysis-specialist`

| Agent | Role | Responsibilities | Work Mode | Dependencies |
|-------|------|-----------------|-----------|--------------|
| **performance-optimization-specialist** | Performance Lead | Cold start optimization, memory optimization, bundle optimization | Primary | Week 8 features |
| **security-analysis-specialist** | Security Lead | Security audit, vulnerability scan, privacy compliance | Primary | Complete feature set |
| **code-review-specialist** | Quality Lead | Code quality, professional naming, documentation | Supporting | Complete codebase |
| **quality-assurance-specialist** | Testing Lead | Final BSM validation, regression testing, edge cases | Supporting | All features |

**Coordination Protocol**:
1. **performance-optimization-specialist** + **security-analysis-specialist** audit in parallel (Day 1-3)
2. **code-review-specialist** reviews code quality (Day 2-4)
3. **quality-assurance-specialist** runs final test suite (Day 3-5)
4. App Store preparation and final validation (Day 4-5)

---

## Parallel vs Sequential Work Strategy

### Parallel Work Opportunities

#### Week 1: Foundation
- **system-architecture-specialist** (Architecture) || **mobile-app-developer** (Basic setup)
- **performance-optimization-specialist** (Monitoring setup) concurrent with implementation

#### Week 2: Authentication  
- **mobile-app-developer** (Auth UI) || **backend-infrastructure-specialist** (Supabase config)
- **security-analysis-specialist** provides guidance to both streams

#### Week 3: Dashboard
- **frontend-development-specialist** (Design) → **mobile-app-developer** (Implementation) || **backend-infrastructure-specialist** (Data layer)

#### Week 4-5: POS Core
- **mobile-app-developer** (UI) || **backend-infrastructure-specialist** (Data)
- **performance-optimization-specialist** (Optimization) || **quality-assurance-specialist** (Testing)

#### Week 6-7: Appointments
- **backend-infrastructure-specialist** (Data) → **mobile-app-developer** (UI) || **performance-optimization-specialist** (Performance)
- **quality-assurance-specialist** (Testing) parallel to performance work

#### Week 8: Client Management
- **mobile-app-developer** (Implementation) || **frontend-development-specialist** (Japanese compliance)
- **security-analysis-specialist** (Privacy audit) || **quality-assurance-specialist** (Testing)

#### Week 9: Production
- **performance-optimization-specialist** (Performance) || **security-analysis-specialist** (Security)
- **code-review-specialist** (Quality) || **quality-assurance-specialist** (Final testing)

### Sequential Dependencies

1. **Week 1 Foundation** → **Week 2 Authentication** (Must have navigation before auth)
2. **Week 2 Authentication** → **Week 3 Dashboard** (Must have auth before showing data)
3. **Week 3 Dashboard** → **Week 4-5 POS** (Must have basic app flow before POS)
4. **Week 4-5 POS** → **Week 6-7 Appointments** (Transaction model affects appointments)
5. **Week 6-7 Appointments** → **Week 8 Client Management** (Appointment data affects client history)
6. **Week 8 Client Management** → **Week 9 Production** (All features must be complete)

---

## Cross-Validation Checkpoints

### Architecture Validation Checkpoints

#### End of Week 1: Foundation Review
**Lead**: `system-architecture-specialist`
**Participants**: `mobile-app-developer`, `performance-optimization-specialist`
**Validation Points**:
- [ ] Architecture decisions documented and approved
- [ ] Navigation structure follows best practices
- [ ] Performance baseline established
- [ ] TypeScript configuration is strict and complete
- [ ] Development workflow is efficient

#### End of Week 2: Security Review
**Lead**: `security-analysis-specialist`
**Participants**: `mobile-app-developer`, `backend-infrastructure-specialist`
**Validation Points**:
- [ ] Authentication flow is secure and follows best practices
- [ ] Multi-tenant isolation is properly implemented
- [ ] Biometric authentication meets security requirements
- [ ] Session management is secure and user-friendly
- [ ] RLS policies prevent data leakage

#### End of Week 3: UX/Cultural Review
**Lead**: `frontend-development-specialist`
**Participants**: `mobile-app-developer`, `quality-assurance-specialist`
**Validation Points**:
- [ ] Japanese cultural compliance is 100% (お客様 usage)
- [ ] Dashboard UX is intuitive and responsive
- [ ] Real-time updates work smoothly
- [ ] Performance targets are met (<2s load time)
- [ ] Accessibility requirements are satisfied

### Quality Assurance Checkpoints

#### End of Week 5: POS System Review
**Lead**: `quality-assurance-specialist`
**Participants**: `mobile-app-developer`, `performance-optimization-specialist`
**Validation Points**:
- [ ] Complete transaction flow works end-to-end
- [ ] Tax calculations are 100% accurate (Japanese standards)
- [ ] Performance targets met (<300ms transaction processing)
- [ ] Offline support works correctly
- [ ] BSM POS scenarios (POS-001 to POS-006) pass

#### End of Week 7: Integration Review
**Lead**: `backend-infrastructure-specialist`
**Participants**: All agents
**Validation Points**:
- [ ] All features integrate correctly
- [ ] Real-time synchronization works across all features
- [ ] Data consistency is maintained
- [ ] Performance remains acceptable with full feature set
- [ ] Multi-tenant isolation works across all features

#### End of Week 8: Compliance Review
**Lead**: `quality-assurance-specialist`
**Participants**: `security-analysis-specialist`, `frontend-development-specialist`
**Validation Points**:
- [ ] Japanese cultural compliance is 100% validated
- [ ] Data privacy requirements met
- [ ] All BSM scenarios pass (156 test cases)
- [ ] Accessibility compliance verified
- [ ] Professional naming conventions enforced

### Final Production Checkpoint

#### End of Week 9: Production Readiness Review
**Lead**: `performance-optimization-specialist` + `security-analysis-specialist`
**Participants**: All agents
**Validation Points**:
- [ ] Performance targets achieved (<3s cold start)
- [ ] Security audit complete with no critical issues
- [ ] Code quality standards met (professional naming, zero TypeScript errors)
- [ ] Test coverage >90% with all BSM scenarios passing
- [ ] App Store submission requirements met
- [ ] Documentation complete and accurate

---

## Agent Communication Protocols

### Daily Standups
**Time**: 9:00 AM JST  
**Duration**: 15 minutes  
**Format**: Async updates in DAILY_STANDUPS.md + sync call for blockers

**Template**:
```markdown
## [Date] - [Agent Name]
### Yesterday's Progress
- [Specific achievements]

### Today's Plan  
- [Specific tasks]

### Blockers/Dependencies
- [Any issues or dependencies]

### Cross-agent Coordination Needed
- [Requests for other agents]
```

### Weekly Sprint Reviews
**Time**: Friday 4:00 PM JST  
**Duration**: 60 minutes  
**Participants**: All active agents for the sprint

**Agenda**:
1. Demo of completed features (15 min)
2. Sprint retrospective (15 min)
3. Cross-validation checkpoint (15 min)
4. Next sprint planning (15 min)

### Cross-Agent Coordination Calls
**Frequency**: As needed, typically 2-3 times per week  
**Duration**: 30 minutes  
**Purpose**: Resolve dependencies, validate integration points, align on technical decisions

### Emergency Escalation Protocol
**Trigger**: Critical blocker affecting sprint timeline  
**Response Time**: <2 hours  
**Escalation Path**: 
1. Immediate Slack/Discord notification to affected agents
2. Emergency call within 2 hours
3. Decision documented in TECHNICAL_DECISIONS.md
4. All agents notified of decision

---

## Agent Expertise Matrix

### Technical Specialization Grid

| Technology/Skill | mobile-app | frontend | backend | system-arch | security | performance | qa | code-review |
|------------------|------------|----------|---------|-------------|----------|-------------|----|---------| 
| **React Native** | 🟢 Expert | 🟡 Basic | ⚪ None | 🟡 Basic | 🟡 Basic | 🟢 Expert | 🟡 Basic | 🟢 Expert |
| **iOS Development** | 🟢 Expert | ⚪ None | ⚪ None | 🟡 Basic | 🟡 Basic | 🟢 Expert | 🟡 Basic | 🟡 Basic |
| **Supabase** | 🟡 Basic | 🟡 Basic | 🟢 Expert | 🟡 Basic | 🟢 Expert | 🟡 Basic | 🟡 Basic | 🟡 Basic |
| **PostgreSQL** | ⚪ None | ⚪ None | 🟢 Expert | 🟡 Basic | 🟢 Expert | 🟡 Basic | 🟡 Basic | 🟡 Basic |
| **TypeScript** | 🟢 Expert | 🟢 Expert | 🟢 Expert | 🟢 Expert | 🟡 Basic | 🟡 Basic | 🟢 Expert | 🟢 Expert |
| **Performance Optimization** | 🟢 Expert | 🟡 Basic | 🟡 Basic | 🟢 Expert | ⚪ None | 🟢 Expert | 🟡 Basic | 🟡 Basic |
| **Security** | 🟡 Basic | 🟡 Basic | 🟢 Expert | 🟡 Basic | 🟢 Expert | ⚪ None | 🟡 Basic | 🟡 Basic |
| **Testing** | 🟡 Basic | 🟡 Basic | 🟡 Basic | 🟡 Basic | 🟡 Basic | 🟡 Basic | 🟢 Expert | 🟡 Basic |
| **Japanese Compliance** | 🟡 Basic | 🟢 Expert | ⚪ None | ⚪ None | ⚪ None | ⚪ None | 🟢 Expert | 🟡 Basic |
| **Architecture Design** | 🟡 Basic | 🟡 Basic | 🟡 Basic | 🟢 Expert | 🟡 Basic | 🟡 Basic | ⚪ None | 🟡 Basic |

**Legend**: 🟢 Expert | 🟡 Basic | ⚪ None

### Cultural and Domain Knowledge

| Domain | mobile-app | frontend | backend | system-arch | security | performance | qa | code-review |
|--------|------------|----------|---------|-------------|----------|-------------|----|---------| 
| **Japanese Salon Operations** | 🟡 Basic | 🟢 Expert | 🟡 Basic | 🟡 Basic | ⚪ None | ⚪ None | 🟢 Expert | 🟡 Basic |
| **iPad POS Systems** | 🟢 Expert | 🟡 Basic | 🟡 Basic | 🟢 Expert | 🟡 Basic | 🟢 Expert | 🟡 Basic | 🟡 Basic |
| **Multi-tenant Architecture** | 🟡 Basic | ⚪ None | 🟢 Expert | 🟢 Expert | 🟢 Expert | 🟡 Basic | 🟡 Basic | 🟡 Basic |
| **Payment Processing** | 🟢 Expert | 🟡 Basic | 🟢 Expert | 🟡 Basic | 🟢 Expert | 🟡 Basic | 🟡 Basic | 🟡 Basic |
| **Real-time Systems** | 🟡 Basic | 🟡 Basic | 🟢 Expert | 🟢 Expert | 🟡 Basic | 🟢 Expert | 🟡 Basic | 🟡 Basic |

---

## Success Metrics by Agent

### mobile-app-developer Metrics
- **Code Quality**: Zero React Native warnings, optimal bundle size
- **Performance**: 60fps UI, <3s cold start, <200MB memory usage
- **Feature Delivery**: All UI components work perfectly on iPad
- **Integration**: Seamless native iOS feature integration

### frontend-development-specialist Metrics
- **Japanese Compliance**: 100% proper terminology usage (お客様)
- **Accessibility**: 100% accessibility compliance score
- **Responsive Design**: Perfect layout in portrait and landscape
- **UX Quality**: Intuitive user flows, minimal learning curve

### backend-infrastructure-specialist Metrics  
- **Query Performance**: All queries <100ms response time
- **Data Integrity**: Zero data inconsistencies or conflicts
- **Real-time Reliability**: 99.9% real-time update success rate
- **Multi-tenant Security**: Perfect salon data isolation

### system-architecture-specialist Metrics
- **Architecture Quality**: Clean, maintainable, scalable design
- **Anti-pattern Prevention**: Zero over-engineering instances
- **Integration Success**: All components work together seamlessly
- **Technical Debt**: Minimal technical debt, well-documented decisions

### security-analysis-specialist Metrics
- **Security Score**: A+ security audit rating
- **Vulnerability Count**: Zero critical or high-risk vulnerabilities  
- **Compliance**: 100% privacy and security compliance
- **Authentication**: 99.5%+ authentication success rate

### performance-optimization-specialist Metrics
- **Cold Start**: <3 seconds on iPad Pro
- **Memory Usage**: <500MB peak, <200MB baseline
- **Network Efficiency**: Minimal data usage, smart caching
- **Battery Impact**: Minimal background processing impact

### quality-assurance-specialist Metrics
- **Test Coverage**: 90%+ code coverage
- **BSM Compliance**: 100% of 156 BSM scenarios pass
- **Japanese Compliance**: 100% cultural compliance validation
- **Bug Prevention**: <5 bugs found in production per month

### code-review-specialist Metrics
- **Naming Quality**: 100% professional naming conventions
- **Code Consistency**: Consistent patterns across entire codebase
- **Documentation**: Complete documentation for all public APIs
- **TypeScript**: Zero any types, 100% type safety

This comprehensive agent coordination strategy ensures clear responsibilities, efficient parallel work, robust quality validation, and successful delivery of the SalonX Tablet POS system.