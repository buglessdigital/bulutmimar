'use client';

import { useEffect, useRef } from 'react';

export default function Portfolio() {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current!;
    if (!video) return;

    let gsapInstance: any;
    let ScrollTriggerInstance: any;
    let fakeTimer: ReturnType<typeof setInterval>;
    let fallbackTimer: ReturnType<typeof setTimeout>;

    async function init() {
      if (!video) return;
      const gsap = (await import('gsap')).default;
      const { ScrollTrigger } = await import('gsap/ScrollTrigger');
      gsap.registerPlugin(ScrollTrigger);

      gsapInstance = gsap;
      ScrollTriggerInstance = ScrollTrigger;

      const loaderEl = document.getElementById('loader');
      const loaderFill = document.querySelector('.loader-fill') as HTMLElement | null;

      let fakeP = 0;
      fakeTimer = setInterval(() => {
        fakeP = Math.min(fakeP + Math.random() * 0.06, 0.9);
        if (loaderFill) loaderFill.style.width = fakeP * 100 + '%';
      }, 80);

      function dismissLoader(cb?: () => void) {
        clearInterval(fakeTimer);
        if (loaderFill) loaderFill.style.width = '100%';
        gsap.to(loaderEl, {
          opacity: 0, duration: 0.9, delay: 0.3, ease: 'power2.inOut',
          onComplete() {
            if (loaderEl) loaderEl.style.display = 'none';
            cb && cb();
          },
        });
      }

      function initScroll() {
        const pin          = document.getElementById('pin-section');
        const heroOverlay  = document.getElementById('hero-overlay');
        const depthOverlay = document.getElementById('depth-overlay');
        const depthLeft    = depthOverlay?.querySelector('.depth-left') as any;
        const depthRight   = depthOverlay?.querySelector('.depth-right') as any;
        const aboutOverlay = document.getElementById('about-overlay');
        const vigEl        = document.getElementById('vignette');

        // RAF throttle: currentTime yalnızca her frame'de bir kez güncellenir
        let rafPending = false;
        let nextTime = 0;

        ScrollTrigger.create({
          trigger: pin,
          start:   'top top',
          end:     'bottom bottom',
          onUpdate(self: any) {
            const d = video.duration;
            if (!d || !isFinite(d)) return;
            nextTime = self.progress * d;
            if (!rafPending) {
              rafPending = true;
              requestAnimationFrame(() => {
                video.currentTime = nextTime;
                rafPending = false;
              });
            }
          },
        });

        gsap.set(heroOverlay, { opacity: 1 });
        gsap.to(heroOverlay, {
          opacity: 0,
          ease: 'none',
          scrollTrigger: {
            trigger: pin,
            start:   'top top',
            end:     '20% top',
            scrub:   true,
          },
        });

        gsap.set(depthOverlay, { opacity: 0 });
        gsap.set(depthLeft,  { opacity: 0, x: -60 });
        gsap.set(depthRight, { opacity: 0, x:  60 });

        const depthTl = gsap.timeline({ paused: true })
          .to(depthOverlay, { opacity: 1, duration: 0.01 }, 0)
          .to(depthLeft,  { opacity: 1, x: 0, ease: 'power2.out', duration: 0.25 }, 0)
          .to(depthRight, { opacity: 1, x: 0, ease: 'power2.out', duration: 0.25 }, 0.03)
          .to({}, { duration: 0.4 })
          .to(depthLeft,  { opacity: 0, x: -30, ease: 'power2.in', duration: 0.2 }, '>')
          .to(depthRight, { opacity: 0, x:  30, ease: 'power2.in', duration: 0.2 }, '<')
          .to(depthOverlay, { opacity: 0, duration: 0.05 }, '>');

        ScrollTrigger.create({
          trigger: pin,
          start:   '25% top',
          end:     '68% top',
          scrub:   1,
          animation: depthTl,
        });

        gsap.set(aboutOverlay, { opacity: 0, y: 50 });
        gsap.to(aboutOverlay, {
          opacity: 1, y: 0,
          duration: 1.2,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: pin,
            start:   '78% top',
            toggleActions: 'play none none reverse',
          },
        });

        ScrollTrigger.create({
          trigger: pin,
          start:   '75% top',
          end:     'bottom bottom',
          onEnter:     () => { if (aboutOverlay) aboutOverlay.style.pointerEvents = 'all'; },
          onLeaveBack: () => { if (aboutOverlay) aboutOverlay.style.pointerEvents = 'none'; },
        });

        ScrollTrigger.create({
          trigger: pin,
          start:   'top top',
          end:     'bottom bottom',
          onUpdate(self: any) {
            const intensity = 0.55 + self.progress * 0.45;
            if (vigEl) vigEl.style.background = `radial-gradient(ellipse at center,
              transparent 20%,
              rgba(0,0,0,${intensity.toFixed(2)}) 100%)`;
          },
        });

        if (heroOverlay) {
          gsap.from([
            heroOverlay.querySelector('.eyebrow'),
            heroOverlay.querySelector('.hero-title'),
            heroOverlay.querySelector('.hero-sub'),
            heroOverlay.querySelector('.scroll-hint'),
          ], {
            opacity: 0, y: 30, duration: 1.2,
            stagger: 0.15, ease: 'power3.out', delay: 0.2,
          });
        }

        gsap.utils.toArray('.project-card').forEach((card: any, i: number) => {
          gsap.from(card, {
            y: 70, opacity: 0, duration: 0.85, delay: i * 0.1, ease: 'power3.out',
            scrollTrigger: {
              trigger: card, start: 'top 88%',
              toggleActions: 'play none none reverse',
            },
          });
        });

        gsap.utils.toArray('.content-section').forEach((sec: any) => {
          const eyebrow = sec.querySelector('.section-eyebrow');
          const title = sec.querySelector('.section-title');
          if (eyebrow || title) {
            const targets = [];
            if (eyebrow) targets.push(eyebrow);
            if (title) targets.push(title);
            gsap.from(targets, {
              y: 30, opacity: 0, duration: 0.8, stagger: 0.1, ease: 'power3.out',
              scrollTrigger: {
                trigger: sec, start: 'top 88%',
                toggleActions: 'play none none reverse',
              },
            });
          }
        });

        gsap.from('.about-grid > *', {
          y: 40, opacity: 0, duration: 0.85, stagger: 0.2, ease: 'power3.out',
          scrollTrigger: {
            trigger: '#about', start: 'top 82%',
            toggleActions: 'play none none reverse',
          },
        });

        gsap.from('.contact-grid > *', {
          y: 40, opacity: 0, duration: 0.85, stagger: 0.2, ease: 'power3.out',
          scrollTrigger: {
            trigger: '#contact', start: 'top 82%',
            toggleActions: 'play none none reverse',
          },
        });
      }

      function boot() {
        video.currentTime = 0;
        const p = video.play();
        if (p) {
          p.then(() => {
            video.pause();
            video.currentTime = 0;
            dismissLoader(initScroll);
          }).catch(() => {
            dismissLoader(initScroll);
          });
        } else {
          video.pause();
          dismissLoader(initScroll);
        }
      }

      video.addEventListener('loadeddata', boot, { once: true });

      fallbackTimer = setTimeout(() => {
        dismissLoader(initScroll);
      }, 8000);
      video.addEventListener('loadeddata', () => clearTimeout(fallbackTimer), { once: true });

      video.load();
    }

    init();

    return () => {
      clearInterval(fakeTimer);
      clearTimeout(fallbackTimer);
      if (ScrollTriggerInstance) {
        ScrollTriggerInstance.getAll().forEach((t: any) => t.kill());
      }
      if (gsapInstance) {
        gsapInstance.killTweensOf('*');
      }
    };
  }, []);

  return (
    <>
      <video
        id="bg-video"
        ref={videoRef}
        src="/video_optimized.mp4"
        muted
        playsInline
        preload="auto"
      />

      <div id="vignette"></div>

      <div id="scroll-container">
        <section id="pin-section">

          <div id="hero-overlay" className="overlay-panel">
            <div className="hero-content">
              <p className="eyebrow">Mimarlık &amp; Tasarım</p>
              <h1 className="hero-title">Mekanın Ruhunu<br /><em>Keşfedin</em></h1>
              <p className="hero-sub">Modern mimari dokunuşlarla geleceği inşa ediyoruz.</p>
              <div className="scroll-hint">
                <span>Aşağı kaydırın</span>
                <div className="scroll-line"></div>
              </div>
            </div>
          </div>

          <div id="depth-overlay" className="overlay-panel">
            <div className="depth-left">
              <h3>İç Mekan Tasarımı</h3>
              <p>Her detay, mekânın ruhunu yansıtır. Işık, doku ve boşluk bir arada çalışır.</p>
            </div>
            <div className="depth-right">
              <h3>Detaylara Odaklanın</h3>
              <p>Malzeme seçiminden renk paletine, her unsur titizlikle kurgulanır.</p>
            </div>
          </div>

          <div id="about-overlay" className="overlay-panel">
            <div className="about-content">
              <div className="about-line"></div>
              <p className="about-eyebrow">Mimar &amp; Tasarımcı</p>
              <h2 className="about-name">Taner Yıldırım</h2>
              <p className="about-bio">
                15 yıllık deneyimimle konut, ticari ve kültürel yapılar tasarlıyorum.
                Minimalizm ve işlevsellik arasındaki dengeyi gözeten projelerim,
                yaşayanların hayatına değer katmayı hedefler.
              </p>
              <div className="about-actions">
                <a href="#projects" className="btn-primary">Projeler</a>
                <a href="#contact" className="btn-ghost">İletişim</a>
              </div>
            </div>
          </div>

        </section>

        <section id="about" className="content-section">
          <div className="section-inner about-inner">
            <div className="about-grid">
              <div className="about-text">
                <p className="section-eyebrow">Hakkımızda</p>
                <h2 className="section-title">Mimariye Felsefik Yaklaşımımız</h2>
                <p>
                  Mekanın sadece fiziksel bir boşluk değil, insan deneyimini şekillendiren canlı bir organizma olduğuna inanıyoruz. Tasarımlarımızda estetik ve fonksiyonelliği harmanlayarak, zamanın ruhunu yakalayan ve geleceğe miras bırakılabilecek yapılar üretiyoruz.
                </p>
                <p>
                  Her projeye, o yerin kültürel ve coğrafi bağlamını derinlemesine inceleyerek başlıyoruz. Sürdürülebilir malzemeler, yenilikçi teknolojiler ve insan odaklı bir yaklaşımla, standartların ötesinde bir mimari vizyon sunuyoruz.
                </p>
                <div className="stats-row">
                  <div className="stat">
                    <span className="stat-num">15+</span>
                    <span className="stat-label">Yıllık Deneyim</span>
                  </div>
                  <div className="stat">
                    <span className="stat-num">120</span>
                    <span className="stat-label">Tamamlanan Proje</span>
                  </div>
                  <div className="stat">
                    <span className="stat-num">14</span>
                    <span className="stat-label">Mimari Ödül</span>
                  </div>
                </div>
              </div>
              <div className="about-image">
                <div className="about-img-wrap">
                  <img src="/project-2.png" alt="Ofis İçi" />
                </div>
              </div>
            </div>
          </div>
        </section>

        <section id="projects" className="content-section">
          <div className="section-inner">
            <p className="section-eyebrow">Seçili Çalışmalar</p>
            <h2 className="section-title">Projeler</h2>
            <div className="projects-grid">
              <article className="project-card" data-index="01">
                <div className="card-img" style={{ backgroundImage: "url('/project-1.png')" }}></div>
                <div className="card-body">
                  <span className="card-num">01</span>
                  <h3>Dış Cephe Yenileme</h3>
                  <p>Beton ve cam diyaloğuyla kent dokusuna özgün bir katkı. Modern mimarinin zarif detayları.</p>
                  <a href="#" className="card-link">İncele →</a>
                </div>
              </article>
              <article className="project-card" data-index="02">
                <div className="card-img" style={{ backgroundImage: "url('/project-2.png')" }}></div>
                <div className="card-body">
                  <span className="card-num">02</span>
                  <h3>İç Mekan Konsepti</h3>
                  <p>Doğal ışık ve malzeme seçimiyle tanımlanan açık plan yaşam alanı. Fonksiyonel minimalizm.</p>
                  <a href="#" className="card-link">İncele →</a>
                </div>
              </article>
              <article className="project-card" data-index="03">
                <div className="card-img" style={{ backgroundImage: "url('/project-3.png')" }}></div>
                <div className="card-body">
                  <span className="card-num">03</span>
                  <h3>Kentsel Dönüşüm</h3>
                  <p>Tarihi dokunun çağdaş bir yorumla yeniden canlandırılması. Şehre kazandırılan yeni bir soluk.</p>
                  <a href="#" className="card-link">İncele →</a>
                </div>
              </article>
            </div>
          </div>
        </section>

        <section id="contact" className="content-section">
          <div className="section-inner contact-inner">
            <p className="section-eyebrow">İletişim</p>
            <h2 className="section-title">Birlikte Çalışalım</h2>
            
            <div className="contact-grid">
              <div className="contact-info">
                <h3>Merkez Ofis</h3>
                <p>Levent Mah. Çamlık Sok. No: 12<br/>Beşiktaş, İstanbul, Türkiye</p>
                
                <div className="contact-links">
                  <a href="mailto:taneryldrm111@gmail.com">taneryldrm111@gmail.com</a>
                  <a href="tel:+905551234567">+90 (555) 123 45 67</a>
                </div>
                
                <div className="social-links">
                  <a href="#">Instagram</a>
                  <a href="#">LinkedIn</a>
                  <a href="#">Behance</a>
                </div>
              </div>
              
              <div className="contact-form">
                <form onSubmit={(e) => e.preventDefault()}>
                  <div className="form-group">
                    <input type="text" placeholder="Adınız Soyadınız" required />
                  </div>
                  <div className="form-group">
                    <input type="email" placeholder="E-posta Adresiniz" required />
                  </div>
                  <div className="form-group">
                    <textarea placeholder="Projenizden veya mesajınızdan bahsedin..." rows={4} required></textarea>
                  </div>
                  <button type="submit" className="btn-primary">Mesaj Gönder</button>
                </form>
              </div>
            </div>
          </div>
        </section>

        <footer>
          <p>© 2026 Taner Yıldırım Mimarlık. Tüm hakları saklıdır.</p>
        </footer>

      </div>

      <div id="loader">
        <div className="loader-inner">
          <div className="loader-bar"><div className="loader-fill"></div></div>
          <p className="loader-text">Yükleniyor…</p>
        </div>
      </div>
    </>
  );
}
