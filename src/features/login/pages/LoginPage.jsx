import { Icon } from "@iconify/react/dist/iconify.js";
import { useAuthStore } from "../../../store/AuthStore";
import shapeBg from "../../../assets/shape-bg.png";

const TESLA_IMG = "https://i.ibb.co/sp0Q2hZS/Whats-App-Image-2025-10-06-at-9-49-13-AM.jpg";

export const LoginPage = () => {
  const { loginGoogle } = useAuthStore();

  return (
    <>
      <style>{`
        @keyframes walkRight {
          0%   { transform: translateX(-150px) scaleX(1);  opacity: 0; }
          6%   { opacity: 0.85; }
          94%  { opacity: 0.85; }
          100% { transform: translateX(calc(100vw + 150px)) scaleX(1);  opacity: 0; }
        }
        @keyframes walkLeft {
          0%   { transform: translateX(calc(100vw + 150px)) scaleX(-1); opacity: 0; }
          6%   { opacity: 0.85; }
          94%  { opacity: 0.85; }
          100% { transform: translateX(-150px) scaleX(-1); opacity: 0; }
        }
        @keyframes fadeUp {
          from { opacity:0; transform:translateY(16px); }
          to   { opacity:1; transform:translateY(0); }
        }
        @keyframes glowPulse {
          0%,100% { box-shadow: 0 0 0 0 rgba(249,115,22,0); }
          50%     { box-shadow: 0 0 40px 8px rgba(29, 22, 249, 0.18); }
        }
      `}</style>

      <main
        className="flex h-screen w-full overflow-hidden select-none relative"
        style={{ background: "#06070f" }}
      >

        {/* ═══ PIKACHU flotando ═══ */}
       

        {/* ═══════════════ PANEL IZQUIERDO — Tesla ═══════════════ */}
        <section className="hidden lg:block lg:w-[55%] relative overflow-hidden">

          {/* Foto de Tesla como fondo */}
          <div
            className="absolute inset-0"
            style={{
              backgroundImage: `url(${TESLA_IMG})`,
              backgroundSize: "cover",
              backgroundPosition: "center top",
            }}
          />

          {/* Overlay oscuro — efecto desvanecido */}
          <div
            className="absolute inset-0"
            style={{
              background: "linear-gradient(to right, rgba(6,7,15,0.35) 0%, rgba(6,7,15,0.82) 100%)",
            }}
          />
          {/* Gradiente izquierda */}
          <div
            className="absolute inset-0"
            style={{
              background: "linear-gradient(to bottom, rgba(6,7,15,0.4) 0%, transparent 30%, transparent 70%, rgba(6,7,15,0.7) 100%)",
            }}
          />

          {/* Orb naranja sutil */}
          <div
          
            className="absolute pointer-events-none rounded-full"
            style={{
              width: 500, height: 500,
              bottom: "-10%", left: "-10%",
              background: "radial-gradient(circle, rgba(22, 48, 249, 0.2) 0%, transparent 65%)",
              filter: "blur(60px)",
            }}
          />

          {/* Contenido encima de Tesla */}
          <div className="relative z-10 h-full flex flex-col justify-between p-12">

            <div style={{ animation: "fadeUp .6s ease both" }}>
              <div className="flex items-center gap-2.5">
                <div className="h-7 w-7  flex items-center justify-center shrink-0">
                 <img src="https://i.ibb.co/b58njxp6/mi-logo-blanco-1.png"/>
                </div>
                <span className="text-white/60 text-sm font-semibold tracking-wide">
                  codigo<span className="text-white">369</span>
                </span>
              </div>
            </div>

            <div className="space-y-5" style={{ animation: "fadeUp .6s ease .15s both" }}>
            
              <div>
                <div
                  className="font-black leading-none tracking-[-0.04em] mb-1"
                  style={{ fontSize: "clamp(3rem,6vw,5rem)", color: "rgba(255,255,255,0.5)" }}
                >
                  Panel
                </div>
                <div
                  className="font-black leading-none tracking-[-0.04em]"
                  style={{ fontSize: "clamp(4.5rem,9vw,7.5rem)", color: "#ffffff" }}
                >
                  Administrativo
                </div>
              </div>
            
              <p className="text-white/40 text-sm max-w-md leading-relaxed font-light">
                "Si conocieras la magnificencia de los números 3, 6 y 9,<br />
                tendrías la llave del universo."
              </p>
              <p className="text-[#eaedf5]/60 text-xs font-medium tracking-wider">— Nikola Tesla</p>
            </div>

            <p className="text-white/15 text-xs" style={{ animation: "fadeUp .6s ease .5s both" }}>
              © {new Date().getFullYear()} codigo369 · Acceso restringido
            </p>
          </div>
        </section>

        {/* ═══════════════ PANEL DERECHO — Login ═══════════════ */}
        <section
          className="flex-1 flex bg-[#0a2b7e] items-center justify-center px-8 sm:px-14 relative z-10"
          style={{ borderLeft: "1px solid rgba(18, 129, 215, 0.05)" }}
        >
          {/* Shape-bg científico como fondo */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              backgroundImage: `url(${shapeBg})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
              opacity: 0.5,
            }}
          />
          {/* Viñeta sutil encima del pattern */}
          <div
            className="absolute inset-0 pointer-events-none"
            style={{
              background: "radial-gradient(ellipse at center, transparent 40%, rgba(6,7,15,0.7) 100%)",
            }}
          />
          {/* Resplandor detrás del card */}
          <div
            className="absolute pointer-events-none rounded-full"
            style={{
              width: 360, height: 360,
              background: "radial-gradient(circle, rgba(22, 26, 249, 0.07) 0%, transparent 70%)",
              filter: "blur(50px)",
              top: "50%", left: "50%",
              transform: "translate(-50%, -50%)",
            }}
          />

          <div
            className="relative w-full max-w-[340px] space-y-8"
            style={{ animation: "fadeUp .6s ease .2s both" }}
          >
            {/* Logo mobile */}
            <div className="flex items-center gap-2 lg:hidden">
              <div className="h-7 w-7  flex items-center justify-center shrink-0">
                 <img src="https://i.ibb.co/b58njxp6/mi-logo-blanco-1.png"/>
                </div>
              <span className="text-white font-bold text-sm">codigo369 Admin</span>
            </div>

            <div>
              <h2 className="text-[1.85rem] font-black text-white tracking-tight leading-tight">
                Bienvenido
              </h2>
              <p className="text-white/30 text-sm mt-1.5">
                Inicia sesión con tu cuenta de Google autorizada.
              </p>
            </div>

            {/* Card login */}
            <div
              className="rounded-2xl p-5 space-y-4"
            
            >
              <button
                onClick={loginGoogle}
                className="w-full flex items-center gap-3 px-4 py-3.5 rounded-xl font-semibold text-sm text-gray-800 bg-white hover:bg-gray-50 active:scale-[0.97] transition-all duration-150 cursor-pointer"
                
              >
                <Icon icon="flat-color-icons:google" className="text-xl shrink-0" />
                <span className="flex-1 text-left">Continuar con Google</span>
                <Icon icon="mdi:arrow-right" className="text-neutral-400 text-sm" />
              </button>

              <div className="flex items-center gap-2">
                <div className="flex-1 h-px" style={{ background: "rgba(255,255,255,0.06)" }} />
                <span className="text-white/20 text-[10px] font-medium tracking-wide">OAuth 2.0</span>
                <div className="flex-1 h-px" style={{ background: "rgba(255,255,255,0.06)" }} />
              </div>

              <p className="text-[11px] text-center leading-relaxed" style={{ color: "rgba(255,255,255,0.18)" }}>
                Solo <span style={{ color: "rgba(255,255,255,0.35)" }} className="font-semibold">super-admin</span> y{" "}
                <span style={{ color: "rgba(255,255,255,0.35)" }} className="font-semibold">testers</span> tienen acceso.
              </p>
            </div>

            <div className="flex items-center justify-center gap-1.5">
              <Icon icon="mdi:lock-outline" className="text-xs" style={{ color: "rgba(255,255,255,0.18)" }} />
              <span className="text-[10px]" style={{ color: "rgba(255,255,255,0.18)" }}>
                Conexión segura · cifrado TLS
              </span>
            </div>
          </div>
        </section>

      </main>
    </>
  );
};
