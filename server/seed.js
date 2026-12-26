import { defaultHomepage, defaultSections, defaultTechAreas } from './techAreasSeed.js'

export const defaultSiteIcons = {
  heroBadge: 'cpu',
  heroWork: 'chevron-right',
  heroCv: 'download',
  experiencePanel: 'factory',
  experienceSkill: 'zap',
  contactSend: 'send',
  projectDefault: 'factory',
  miniProjectDefault: 'cpu',
}

export const defaultContent = {
  sections: { ...defaultSections },
  homepage: { ...defaultHomepage },
  siteIcons: { ...defaultSiteIcons },
  techAreas: defaultTechAreas,
  profile: {
    monogram: 'SJ',
    name: 'Shishan Jayathilaka',
    role: 'Automation and IoT Engineer',
    bio: 'I build clear, reliable Industry 4.0 systems that connect OT, IT, and software — from PLC/SCADA and machine vision to IIoT platforms and plant integrations.',
    location: 'Sri Lanka',
    company: 'Hemas Consumer Brands',
    companyRole: 'Automation & IoT Engineer',
    experienceYears: '2+',
    email: 'mailto:hello@example.com',
    linkedin: 'https://linkedin.com',
    github: 'https://github.com',
    cvUrl: '#',
    available: true,
    badge: 'OT × IT × Software',
    photoUrl: '/images/portrait.png',
    backdropUrl: '/images/gel-fluid.jpg',
    aboutText:
      'I focus on practical automation and IoT delivery — reliable integrations, readable software, and outcomes operators can trust.',
    contactHeadline: "Let's build something useful",
    contactText: 'Open to automation, IoT, and Industry 4.0 roles.',
  },
  stats: [
    { id: 's1', value: '10+', label: 'Projects Delivered', icon: 'grid' },
    { id: 's2', value: '2+', label: 'Years Experience', icon: 'clock' },
    { id: 's3', value: '3', label: 'Core Domains', icon: 'cpu' },
    { id: 's4', value: 'I4.0', label: 'Smart Manufacturing', icon: 'factory' },
  ],
  skills: [
    {
      id: 'skill-modbus',
      name: 'Modbus',
      icon: 'plug',
      logoUrl: '',
      level: 'Skilled',
      summary: 'Industrial serial & TCP fieldbus for PLCs and sensors.',
      details:
        'I use Modbus RTU/TCP to integrate PLCs, energy meters, and process instruments into SCADA and IIoT gateways — mapping registers, handling polling windows, and validating live tags for reliable plant data.',
      enabled: true,
      order: 1,
    },
    {
      id: 'skill-plc',
      name: 'PLC Programming',
      icon: 'cpu',
      logoUrl: '',
      level: 'Skilled',
      summary: 'Logic, interlocks, and machine sequences on the shop floor.',
      details:
        'Experience building and commissioning PLC logic for packaging and utility systems, including handshake with vision systems, safety-aware sequences, and HMI feedback loops.',
      enabled: true,
      order: 2,
    },
    {
      id: 'skill-scada',
      name: 'SCADA & HMI',
      icon: 'gauge',
      logoUrl: '',
      level: 'Skilled',
      summary: 'Operator screens, alarms, and plant visibility.',
      details:
        'Designing clear SCADA/HMI views for operators — alarms, trends, and control actions that stay readable under real production pressure.',
      enabled: true,
      order: 3,
    },
    {
      id: 'skill-mqtt',
      name: 'MQTT / IIoT',
      icon: 'signal',
      logoUrl: '',
      level: 'Skilled',
      summary: 'Event-driven connectivity from edge to cloud.',
      details:
        'Building MQTT topic models for machines and utilities, bridging OT protocols into dashboards, and keeping payloads lean for stable plant networks.',
      enabled: true,
      order: 4,
    },
    {
      id: 'skill-opcua',
      name: 'OPC UA',
      icon: 'server',
      logoUrl: '',
      level: 'Learning → Applied',
      summary: 'Secure information modeling between OT and IT.',
      details:
        'Using OPC UA to expose structured machine data to higher-level systems with better typing and security than classic poll-only protocols.',
      enabled: true,
      order: 5,
    },
    {
      id: 'skill-python',
      name: 'Python',
      icon: 'activity',
      logoUrl: '',
      level: 'Skilled',
      summary: 'Scripts, APIs, and automation tooling.',
      details:
        'Writing Python services for data collection, protocol adapters, reporting, and small plant utilities that sit beside PLC/SCADA stacks.',
      enabled: true,
      order: 6,
    },
    {
      id: 'skill-vision',
      name: 'Machine Vision',
      icon: 'activity',
      logoUrl: '',
      level: 'Skilled',
      summary: 'Inspection pipelines linked to line control.',
      details:
        'Integrating camera inspection with PLC rejects/accepts, tuning thresholds with operators, and keeping cycle-time impact low.',
      enabled: true,
      order: 7,
    },
    {
      id: 'skill-docker',
      name: 'Docker',
      icon: 'server',
      logoUrl: '',
      level: 'Applied',
      summary: 'Packaging edge and app services consistently.',
      details:
        'Containerizing dashboards, brokers, and helper services so plant deployments stay repeatable across environments.',
      enabled: true,
      order: 8,
    },
  ],
  projects: [
    {
      id: 'vision-line',
      title: 'Vision Inspection Line',
      category: 'Machine Vision',
      description:
        'Real-time defect detection with camera pipelines, PLC handshakes, and operator HMI.',
      imageUrl: '',
      link: '',
      featured: true,
      enabled: true,
      order: 1,
    },
    {
      id: 'iiot-portal',
      title: 'Plant IIoT Portal',
      category: 'IIoT / SCADA',
      description:
        'MQTT monitoring for multi-protocol assets with role-based plant visibility.',
      imageUrl: '',
      link: '',
      featured: true,
      enabled: true,
      order: 2,
    },
    {
      id: 'ot-it-bridge',
      title: 'OT–IT Bridge',
      category: 'Integration',
      description:
        'Secure shop-floor to enterprise connectivity with OPC UA, REST, and cloud sync.',
      imageUrl: '',
      link: '',
      featured: true,
      enabled: true,
      order: 3,
    },
  ],
  miniProjects: [
    {
      id: 'mini-modbus-lab',
      title: 'Modbus Tag Simulator',
      category: 'Protocol Lab',
      description: 'Small tool to poll Modbus TCP registers and visualize live tag changes for troubleshooting.',
      imageUrl: '',
      link: '',
      featured: true,
      enabled: true,
      order: 1,
    },
    {
      id: 'mini-mqtt-dash',
      title: 'MQTT Line Pulse Board',
      category: 'IIoT',
      description: 'Lightweight dashboard that listens to machine heartbeats and shows online/offline state.',
      imageUrl: '',
      link: '',
      featured: true,
      enabled: true,
      order: 2,
    },
    {
      id: 'mini-opc-bridge',
      title: 'OPC UA Read Demo',
      category: 'Integration',
      description: 'Demo client reading structured nodes and publishing selected values over MQTT.',
      imageUrl: '',
      link: '',
      featured: true,
      enabled: true,
      order: 3,
    },
  ],
  experience: [
    {
      id: 'exp-hcb',
      company: 'Hemas Consumer Brands',
      companyLogoUrl: '',
      companyUrl: '',
      role: 'Automation & IoT Engineer',
      employmentType: 'Full-time',
      location: 'Sri Lanka',
      workMode: 'On-site',
      startDate: 'Jan 2024',
      endDate: 'Present',
      description:
        'Delivering plant automation, IIoT connectivity, and Industry 4.0 integrations across manufacturing lines.',
      highlights: ['SCADA / HMI', 'Machine Vision', 'MQTT / OPC UA'],
      enabled: true,
      order: 1,
    },
  ],
  navLinks: [
    { id: 'home', label: 'Home', path: '/' },
    { id: 'projects', label: 'Corporate', path: '/corporate' },
    { id: 'mini-projects', label: 'Mini Projects', path: '/mini-projects' },
    { id: 'experience', label: 'Experience', path: '/experience' },
    { id: 'skills', label: 'Skills', path: '/skills' },
    { id: 'tech-areas', label: 'Technologies', path: '/technologies' },
    { id: 'about', label: 'About', path: '/about' },
    { id: 'contact', label: 'Contact', path: '/contact' },
  ],
}

const skillIconFallback = {
  PLC: 'cpu',
  SCADA: 'gauge',
  'Machine Vision': 'activity',
  Python: 'activity',
  Docker: 'server',
  MQTT: 'signal',
  'OPC UA': 'server',
  React: 'grid',
  SQL: 'chart-bar',
  Azure: 'signal',
  Modbus: 'plug',
}

export function normalizeContent(raw = {}) {
  const base = {
    ...defaultContent,
    ...raw,
    profile: { ...defaultContent.profile, ...(raw.profile || {}) },
    stats: Array.isArray(raw.stats) ? raw.stats : defaultContent.stats,
    projects: Array.isArray(raw.projects) ? raw.projects : defaultContent.projects,
    miniProjects: Array.isArray(raw.miniProjects) ? raw.miniProjects : defaultContent.miniProjects,
    experience: Array.isArray(raw.experience) ? raw.experience : defaultContent.experience,
    navLinks: Array.isArray(raw.navLinks) ? raw.navLinks : defaultContent.navLinks,
  }

  const skills = Array.isArray(raw.skills) ? raw.skills : defaultContent.skills
  const skillsAreLegacyStrings = skills.length > 0 && skills.every((s) => typeof s === 'string')

  if (skillsAreLegacyStrings) {
    base.skills = defaultContent.skills
  } else {
    base.skills = skills.map((skill, index) => {
      if (typeof skill === 'string') {
        return {
          id: `skill-${skill.toLowerCase().replace(/\s+/g, '-')}`,
          name: skill,
          icon: skillIconFallback[skill] || 'zap',
          logoUrl: '',
          level: 'Skilled',
          summary: `${skill} experience and applied learning.`,
          details: `Add more detail about how you use ${skill} in real projects.`,
          projectIds: [],
          enabled: true,
          order: index + 1,
        }
      }

      return {
        id: skill.id || `skill-${index + 1}`,
        name: skill.name || 'Skill',
        icon: skill.icon || 'zap',
        logoUrl: skill.logoUrl || '',
        level: skill.level || 'Skilled',
        summary: skill.summary || '',
        details: skill.details || '',
        projectIds: Array.isArray(skill.projectIds) ? skill.projectIds : [],
        enabled: skill.enabled !== false,
        order: Number(skill.order ?? index + 1),
      }
    })
  }

  if (!Array.isArray(raw.miniProjects)) {
    base.miniProjects = defaultContent.miniProjects
  }

  base.sections = { ...defaultSections, ...(raw.sections || {}) }
  base.homepage = { ...defaultHomepage, ...(raw.homepage || {}) }
  base.siteIcons = { ...defaultSiteIcons, ...(raw.siteIcons || {}) }
  // Always keep header order aligned with site top → bottom
  base.navLinks = defaultContent.navLinks

  if (!Array.isArray(raw.techAreas) || raw.techAreas.length === 0) {
    base.techAreas = defaultTechAreas
  } else {
    base.techAreas = raw.techAreas.map((area, index) => ({
      id: area.id || `area-${index + 1}`,
      title: area.title || 'Technology area',
      description: area.description || '',
      icon: area.icon || 'grid',
      imageUrl: area.imageUrl || '',
      logoUrl: area.logoUrl || '',
      projectIds: Array.isArray(area.projectIds) ? area.projectIds : [],
      enabled: area.enabled !== false,
      order: Number(area.order ?? index + 1),
      items: Array.isArray(area.items)
        ? area.items.map((item, itemIndex) => ({
            id: item.id || `item-${index + 1}-${itemIndex + 1}`,
            name: item.name || 'Technology',
            icon: item.icon || 'check',
            logoUrl: item.logoUrl || '',
            imageUrl: item.imageUrl || '',
            summary: item.summary || '',
            projectIds: Array.isArray(item.projectIds) ? item.projectIds : [],
            enabled: item.enabled !== false,
            order: Number(item.order ?? itemIndex + 1),
          }))
        : [],
    }))
  }

  const withEnabled = (list) =>
    (list || []).map((item) => ({ ...item, enabled: item.enabled !== false }))

  const withProjectShape = (list, defaultNda) =>
    withEnabled(list).map((item) => ({
      icon: '',
      challenge: '',
      solution: '',
      impact: '',
      architecture: [],
      metrics: [],
      ndaProtected: defaultNda,
      ...item,
      architecture: Array.isArray(item.architecture) ? item.architecture : [],
      metrics: Array.isArray(item.metrics) ? item.metrics : [],
    }))

  base.projects = withProjectShape(base.projects, true)
  base.miniProjects = withProjectShape(base.miniProjects, false)
  base.experience = withEnabled(base.experience).map((item) => ({
    companyLogoUrl: '',
    companyUrl: '',
    employmentType: '',
    workMode: '',
    ...item,
  }))
  base.stats = withEnabled(base.stats)

  return base
}
