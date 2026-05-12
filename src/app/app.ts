import { CommonModule, DOCUMENT } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import {
  AfterViewInit,
  Component,
  ElementRef,
  OnDestroy,
  OnInit,
  ViewChild,
  computed,
  inject,
  signal,
} from '@angular/core';
import { animate, inView, stagger } from 'motion';
import { catchError, forkJoin, of } from 'rxjs';

interface Skill {
  name: string;
  level: number;
}

interface SkillGroup {
  title: string;
  icon: string;
  skills: Skill[];
}

interface Project {
  title: string;
  stack: string[];
  description: string;
  github: string;
  features: string[];
}

interface GitHubUser {
  login: string;
  followers: number;
  following: number;
  public_repos: number;
  avatar_url: string;
  html_url: string;
}

interface GitHubRepo {
  id: number;
  name: string;
  description: string | null;
  html_url: string;
  stargazers_count: number;
  forks_count: number;
  language: string | null;
  updated_at: string;
}

interface GitHubEvent {
  id: string;
  type: string;
  repo: {
    name: string;
  };
  created_at: string;
}

interface ActivityPoint {
  date: string;
  count: number;
}

interface LanguageUsage {
  name: string;
  count: number;
  percent: number;
}

@Component({
  selector: 'app-root',
  imports: [CommonModule],
  templateUrl: './app.html',
  styleUrl: './app.css',
})
export class App implements OnInit, AfterViewInit, OnDestroy {
  @ViewChild('particleCanvas') private readonly particleCanvas?: ElementRef<HTMLCanvasElement>;

  private readonly http = inject(HttpClient);
  private readonly document = inject(DOCUMENT);

  protected readonly navItems = [
    { id: 'home', label: 'Home' },
    { id: 'about', label: 'About' },
    { id: 'skills', label: 'Skills' },
    { id: 'experience', label: 'Experience' },
    { id: 'projects', label: 'Projects' },
    { id: 'services', label: 'Services' },
    { id: 'github', label: 'GitHub' },
    { id: 'resume', label: 'Resume' },
    { id: 'contact', label: 'Contact' },
  ];

 protected readonly roles = [
  'Java Developer',
  'Backend Developer',
  'Spring Boot Developer',
];
  protected readonly statCards = [
    
    'Production Backend Systems',
    'Scalable Microservices',
    'Distributed Systems',
    'Kafka & Redis Integration',
    'Database Design',
    'System Design',
    'Data Structures & Algorithms',
  ];

  protected readonly skillGroups: SkillGroup[] = [
    {
      title: 'Backend Skills',
      icon: 'server',
      skills: [
        { name: 'Java', level: 95 },
        { name: 'Spring Boot', level: 93 },
        { name: 'REST APIs', level: 92 },
        { name: 'Microservices', level: 90 },
        { name: 'Apache Kafka', level: 89 },
        { name: 'Redis', level: 88 },
        { name: 'Hibernate', level: 87 },
      ],
    },
    {
      title: 'Databases',
      icon: 'database',
      skills: [
        { name: 'MySQL', level: 89 },
        { name: 'MongoDB', level: 86 },
      ],
    },
    {
      title: 'Concepts',
      icon: 'layers',
      skills: [
        { name: 'Concurrency', level: 91 },
        { name: 'Multithreading', level: 90 },
        { name: 'Distributed Systems', level: 89 },
        { name: 'System Design', level: 88 },
        { name: 'OOP', level: 93 },
        { name: 'DSA', level: 85 },
      ],
    },
    {
      title: 'Tools',
      icon: 'tool',
      skills: [
        { name: 'Git', level: 90 },
        { name: 'Docker', level: 86 },
        { name: 'Postman', level: 89 },
        { name: 'Linux', level: 84 },
        { name: 'Shell Scripting', level: 82 },
      ],
    },
    {
      title: 'Frontend',
      icon: 'monitor',
      skills: [
        { name: 'Angular Basics', level: 76 },
        { name: 'HTML', level: 80 },
        { name: 'CSS', level: 78 },
        { name: 'JavaScript', level: 79 },
      ],
    },
  ];

  protected readonly experienceItems = [
    'Developed scalable Spring Boot microservices',
    'Designed Inventory Management Systems',
    'Improved API response times by 30%',
    'Implemented Redis caching',
    'Developed Kafka-based event-driven workflows',
    'Built concurrent order processing systems',
    'Prevented overselling with transactional logic',
    'Delivered client-based backend solutions',
  ];

  protected readonly projects: Project[] = [
    {
      title: 'Inventory Management System',
      stack: ['Spring Boot', 'MongoDB', 'Redis', 'Kafka', 'Docker'],
      description:
        'Designed a scalable inventory system managing vendors, warehouses, and order workflows. Implemented stock reservation systems, concurrency control, Redis caching, and Kafka-based asynchronous processing.',
      github: 'https://github.com/MohammadAyan2001/Inventory',
      features: [
        'Redis caching',
        'Kafka event processing',
        'Concurrent request handling',
        'Dockerized deployment',
        'Transaction management',
      ],
    },
    {
      title: 'Student Management System',
      stack: ['Spring Boot', 'MySQL', 'REST API'],
      description:
        'A student management platform for handling records, operations, and backend workflows with clean architecture and database integration.',
      github: 'https://github.com/MohammadAyan2001/student-compressed',
      features: ['Layered architecture', 'Data validation', 'CRUD workflow APIs', 'DB integration'],
    },
    {
      title: 'Hospital Management System',
      stack: ['Spring Boot', 'MySQL', 'Hibernate'],
      description:
        'A hospital management backend system for managing patients, doctors, appointments, and administrative workflows using Spring Boot.',
      github: 'https://github.com/MohammadAyan2001/HospitalManagementSystem-using-Spring-Boot',
      features: ['Patient workflows', 'Appointment logic', 'Role-ready structure', 'Robust service layer'],
    },
  ];

  protected readonly socialLinks = {
    github: 'https://github.com/MohammadAyan2001/',
    leetcode: 'https://leetcode.com/u/MohammadAyan/',
    linkedin: 'https://www.linkedin.com/in/mohammad-ayan-0308a71a7/',
    email: 'mailto:mohammadayan9566@gmail.com',
    phone: 'tel:+919936673360',
  };

  protected readonly loading = signal(true);
  protected readonly currentRole = signal('Spring Boot Developer');
  protected readonly typedRole = signal('');
  protected readonly scrollProgress = signal(0);
  protected readonly activeSection = signal('home');
  protected readonly menuOpen = signal(false);
  protected readonly darkMode = signal(true);
  protected readonly showCursorGlow = signal(false);
  protected readonly cursorX = signal(0);
  protected readonly cursorY = signal(0);

  protected readonly githubUser = signal<GitHubUser | null>(null);
  protected readonly githubRepos = signal<GitHubRepo[]>([]);
  protected readonly githubEvents = signal<GitHubEvent[]>([]);
  protected readonly activityHeat = signal<ActivityPoint[]>([]);
  protected readonly languageUsage = signal<LanguageUsage[]>([]);
  protected readonly githubLoading = signal(true);

  protected readonly themeClass = computed(() => (this.darkMode() ? 'theme-dark' : 'theme-light'));

  private typingInterval?: ReturnType<typeof setInterval>;
  private loadingTimeout?: ReturnType<typeof setTimeout>;
  private particleAnimationFrame?: number;
  private cleanupMotion: Array<() => void> = [];
  private readonly particles: Array<{
    x: number;
    y: number;
    vx: number;
    vy: number;
    size: number;
    alpha: number;
  }> = [];

  private readonly onMouseMove = (event: MouseEvent): void => {
    this.cursorX.set(event.clientX);
    this.cursorY.set(event.clientY);
  };

  private readonly onScroll = (): void => {
    const scrollTop = window.scrollY;
    const docHeight = this.document.documentElement.scrollHeight - window.innerHeight;
    const progress = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
    this.scrollProgress.set(Math.min(100, Math.max(0, progress)));
    this.updateActiveSection();
  };

  ngOnInit(): void {
    this.initializeTheme();
    this.startLoadingScreen();
    this.startTypingAnimation();
    this.fetchGitHubData();

    window.addEventListener('mousemove', this.onMouseMove);
    window.addEventListener('scroll', this.onScroll, { passive: true });
    this.showCursorGlow.set(window.innerWidth > 960);
  }

  ngAfterViewInit(): void {
    this.initScrollAnimations();
    this.initParticleBackground();
  }

  ngOnDestroy(): void {
    if (this.typingInterval) {
      clearInterval(this.typingInterval);
    }

    if (this.loadingTimeout) {
      clearTimeout(this.loadingTimeout);
    }

    if (this.particleAnimationFrame) {
      cancelAnimationFrame(this.particleAnimationFrame);
    }

    this.cleanupMotion.forEach((cleanup) => cleanup());
    window.removeEventListener('mousemove', this.onMouseMove);
    window.removeEventListener('scroll', this.onScroll);
  }

  protected toggleTheme(): void {
    const isDark = !this.darkMode();
    this.darkMode.set(isDark);
    localStorage.setItem('ayan_portfolio_theme', isDark ? 'dark' : 'light');
  }

  protected toggleMenu(): void {
    this.menuOpen.set(!this.menuOpen());
  }

  protected closeMenu(): void {
    this.menuOpen.set(false);
  }

  protected scrollToSection(sectionId: string): void {
    this.document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    this.closeMenu();
  }

  protected roleText(): string {
    return this.typedRole();
  }

  protected trackProject(index: number): number {
    return index;
  }

  protected trackSkillGroup(index: number): number {
    return index;
  }

  protected trackSkill(index: number): number {
    return index;
  }

  private initializeTheme(): void {
    const stored = localStorage.getItem('ayan_portfolio_theme');
    this.darkMode.set(stored !== 'light');
  }

  private startLoadingScreen(): void {
    this.loadingTimeout = setTimeout(() => {
      this.loading.set(false);
      const heroElements = this.document.querySelectorAll<HTMLElement>('[data-hero-item]');
      animate(
        heroElements,
        { opacity: [0, 1], transform: ['translateY(18px)', 'translateY(0px)'] } as any,
        { delay: stagger(0.12), duration: 0.7 },
      );
    }, 1500);
  }

  private startTypingAnimation(): void {
    let roleIndex = 0;
    let charIndex = 0;
    let deleting = false;

    this.typingInterval = setInterval(() => {
      const current = this.roles[roleIndex] ?? this.roles[0];

      if (!deleting) {
        charIndex += 1;
        this.typedRole.set(current.slice(0, charIndex));

        if (charIndex === current.length) {
          deleting = true;
          this.currentRole.set(current);
        }
      } else {
        charIndex -= 1;
        this.typedRole.set(current.slice(0, Math.max(0, charIndex)));

        if (charIndex <= 0) {
          deleting = false;
          roleIndex = (roleIndex + 1) % this.roles.length;
        }
      }
    }, 90);
  }

  private fetchGitHubData(): void {
    const username = 'MohammadAyan2001';
    const userUrl = `https://api.github.com/users/${username}`;
    const repoUrl = `https://api.github.com/users/${username}/repos?sort=updated&per_page=12`;
    const eventUrl = `https://api.github.com/users/${username}/events/public?per_page=20`;

    forkJoin({
      user: this.http.get<GitHubUser>(userUrl).pipe(catchError(() => of(null))),
      repos: this.http.get<GitHubRepo[]>(repoUrl).pipe(catchError(() => of([]))),
      events: this.http.get<GitHubEvent[]>(eventUrl).pipe(catchError(() => of([]))),
    }).subscribe(({ user, repos, events }) => {
      this.githubUser.set(user);
      const filteredRepos = repos
        .filter((repo) => !repo.name.toLowerCase().includes('config'))
        .sort((a, b) => +new Date(b.updated_at) - +new Date(a.updated_at));

      this.githubRepos.set(filteredRepos.slice(0, 6));
      this.githubEvents.set(events.slice(0, 8));
      this.activityHeat.set(this.generateActivityHeat(events));
      this.languageUsage.set(this.generateLanguageUsage(filteredRepos));
      this.githubLoading.set(false);

      // GitHub cards are rendered after initial view hooks, so animate them after data binds.
      requestAnimationFrame(() => this.animateGitHubCards());
    });
  }

  private generateActivityHeat(events: GitHubEvent[]): ActivityPoint[] {
    const map = new Map<string, number>();

    events.forEach((event) => {
      const dateKey = new Date(event.created_at).toISOString().slice(0, 10);
      map.set(dateKey, (map.get(dateKey) ?? 0) + 1);
    });

    return Array.from(map.entries())
      .map(([date, count]) => ({ date, count }))
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-14);
  }

  private generateLanguageUsage(repos: GitHubRepo[]): LanguageUsage[] {
    const languageCounts = new Map<string, number>();

    repos.forEach((repo) => {
      if (!repo.language) {
        return;
      }

      languageCounts.set(repo.language, (languageCounts.get(repo.language) ?? 0) + 1);
    });

    const total = Array.from(languageCounts.values()).reduce((sum, value) => sum + value, 0) || 1;

    return Array.from(languageCounts.entries())
      .map(([name, count]) => ({
        name,
        count,
        percent: Math.round((count / total) * 100),
      }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  }

  private updateActiveSection(): void {
    const sections = this.navItems
      .map((item) => this.document.getElementById(item.id))
      .filter((section): section is HTMLElement => section !== null);

    for (const section of sections) {
      const rect = section.getBoundingClientRect();
      if (rect.top <= 140 && rect.bottom > 140) {
        this.activeSection.set(section.id);
        break;
      }
    }
  }

  private animateGitHubCards(): void {
    const repoCards = this.document.querySelectorAll<HTMLElement>('#github .repo-grid [data-stagger-item]');
    const leftColumnItems = this.document.querySelectorAll<HTMLElement>(
      '#github .left-col [data-stagger-item], #github .right-col [data-stagger-item]',
    );

    if (repoCards.length > 0) {
      animate(
        repoCards,
        { opacity: [0, 1], transform: ['translateY(20px)', 'translateY(0px)'] } as any,
        { delay: stagger(0.06), duration: 0.6 },
      );
    }

    if (leftColumnItems.length > 0) {
      animate(
        leftColumnItems,
        { opacity: [0, 1], transform: ['translateY(16px)', 'translateY(0px)'] } as any,
        { delay: stagger(0.04), duration: 0.45 },
      );
    }
  }

  private initScrollAnimations(): void {
    const revealElements = this.document.querySelectorAll<HTMLElement>('.reveal');
    revealElements.forEach((element) => {
      const cleanup = inView(
        element,
        () => {
          animate(
            element,
            {
              opacity: [0, 1],
              transform: ['translateY(36px) scale(0.98)', 'translateY(0px) scale(1)'],
            } as any,
            { duration: 0.85, ease: [0.22, 1, 0.36, 1] },
          );
        },
        { margin: '-10% 0px -10% 0px' },
      );

      this.cleanupMotion.push(cleanup);
    });

    const staggerGroups = this.document.querySelectorAll<HTMLElement>('[data-stagger-group]');
    staggerGroups.forEach((group) => {
      const children = group.querySelectorAll<HTMLElement>('[data-stagger-item]');
      children.forEach((child) => {
        child.style.opacity = '0';
        child.style.transform = 'translateY(20px)';
      });

      const cleanup = inView(group, () => {
        const visibleChildren = group.querySelectorAll<HTMLElement>('[data-stagger-item]');
        animate(
          visibleChildren,
          { opacity: [0, 1], transform: ['translateY(24px)', 'translateY(0px)'] } as any,
          { delay: stagger(0.08), duration: 0.65 },
        );
      });

      this.cleanupMotion.push(cleanup);
    });
  }

  private initParticleBackground(): void {
    const canvas = this.particleCanvas?.nativeElement;
    if (!canvas) {
      return;
    }

    const context = canvas.getContext('2d');
    if (!context) {
      return;
    }

    const resize = (): void => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
      this.seedParticles(canvas.width, canvas.height);
    };

    const draw = (): void => {
      context.clearRect(0, 0, canvas.width, canvas.height);

      for (const particle of this.particles) {
        particle.x += particle.vx;
        particle.y += particle.vy;

        if (particle.x <= 0 || particle.x >= canvas.width) {
          particle.vx *= -1;
        }

        if (particle.y <= 0 || particle.y >= canvas.height) {
          particle.vy *= -1;
        }

        context.beginPath();
        context.fillStyle = `rgba(66, 198, 255, ${particle.alpha})`;
        context.arc(particle.x, particle.y, particle.size, 0, Math.PI * 2);
        context.fill();
      }

      for (let i = 0; i < this.particles.length; i += 1) {
        for (let j = i + 1; j < this.particles.length; j += 1) {
          const first = this.particles[i];
          const second = this.particles[j];
          const distance = Math.hypot(first.x - second.x, first.y - second.y);

          if (distance < 120) {
            context.beginPath();
            context.strokeStyle = `rgba(71, 112, 255, ${0.18 - distance / 1200})`;
            context.lineWidth = 1;
            context.moveTo(first.x, first.y);
            context.lineTo(second.x, second.y);
            context.stroke();
          }
        }
      }

      this.particleAnimationFrame = requestAnimationFrame(draw);
    };

    resize();
    draw();
    window.addEventListener('resize', resize);
    this.cleanupMotion.push(() => window.removeEventListener('resize', resize));
  }

  private seedParticles(width: number, height: number): void {
    this.particles.length = 0;
    const density = Math.min(70, Math.max(35, Math.floor(width / 28)));

    for (let i = 0; i < density; i += 1) {
      this.particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * 0.45,
        vy: (Math.random() - 0.5) * 0.45,
        size: Math.random() * 1.8 + 0.6,
        alpha: Math.random() * 0.7 + 0.18,
      });
    }
  }
}
