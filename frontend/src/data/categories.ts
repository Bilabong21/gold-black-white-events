export type Category = {
  id: string;
  name: string;
  description: string;
  provinces: string[];
  secretaryEmails?: string[];
  logo_url?: string;
};

export const CATEGORIES: Category[] = [
  {
    id: 'synod',
    name: 'SYNOD',
    description: 'The overarching governing assembly for multiple presbyteries and congregations.',
    provinces: ['Gauteng', 'North West', 'Free State', 'Northern Cape'],
    secretaryEmails: ['synod.secretary@example.org'],
    logo_url: '/logos/synod.svg',
  },
  {
    id: 'mca',
    name: 'MCA',
    description: 'Men Christian Association — ministry and fellowship for men.',
    provinces: ['Gauteng', 'North West'],
    secretaryEmails: ['mca.secretary@example.org'],
    logo_url: '/logos/mca.svg',
  },
  {
    id: 'yca_ywca',
    name: 'YCA / YWCA',
    description: 'Youth and women associations focused on discipleship and outreach.',
    provinces: ['Gauteng', 'Free State', 'North West'],
    secretaryEmails: ['yca.secretary@example.org', 'ywca.secretary@example.org'],
    logo_url: '/logos/yca_ywca.svg',
  },
  {
    id: 'children_ministry',
    name: 'Children Ministry',
    description: 'Programs and ministries designed to nurture children in faith and discipleship.',
    provinces: ['Gauteng', 'North West', 'Free State', 'Northern Cape'],
    secretaryEmails: ['children.secretary@example.org'],
    logo_url: '/logos/children_ministry.svg',
  },
  {
    id: 'pec_gp_nw',
    name: 'PEC (Gauteng & North West)',
    description: 'Provincial Executive Council serving Gauteng and North West regions.',
    provinces: ['Gauteng', 'North West'],
    secretaryEmails: ['pec.gp.nw.secretary@example.org'],
    logo_url: '/logos/pec_gp_nw.svg',
  },
  {
    id: 'pec_fs_nc',
    name: 'PEC (Free State & Northern Cape)',
    description: 'Provincial Executive Council serving Free State and Northern Cape.',
    provinces: ['Free State', 'Northern Cape'],
    secretaryEmails: ['pec.fs.nc.secretary@example.org'],
    logo_url: '/logos/pec_fs_nc.svg',
  },
  {
    id: 'wca',
    name: 'WCA',
    description: 'Women Christian Association — serving women in ministry and community.',
    provinces: ['Gauteng', 'Free State'],
    secretaryEmails: ['wca.secretary@example.org'],
    logo_url: '/logos/wca.svg',
  },
];
