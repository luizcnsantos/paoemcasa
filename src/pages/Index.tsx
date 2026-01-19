import { useCallback, useMemo, useState } from "react";
import { X } from "lucide-react";
import { toast } from "sonner";
import breadImage from "@/assets/bread.png";
import milkImage from "@/assets/milk.png";
import juiceImage from "@/assets/juice.png";
import mortadellaImage from "@/assets/mortadella.png";
import VerificationMethodScreen from "@/components/VerificationMethodScreen";
import OTPScreen from "@/components/OTPScreen";
import AddressScreen from "@/components/AddressScreen";
import HomeScreen from "@/components/HomeScreen";
import CatalogScreen from "@/components/CatalogScreen";
import CheckoutScreen from "@/components/CheckoutScreen";
import TrackingScreen from "@/components/TrackingScreen";
import PaoBot from "@/components/PaoBot";

type Step = "email" | "verification-method" | "otp" | "address" | "home" | "catalog" | "checkout" | "tracking";

type VerificationMethod = "sms" | "whatsapp" | "email";

interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
}

interface Address {
  cep: string;
  street: string;
  number: string;
  complement: string;
  neighborhood: string;
  city: string;
}

interface AddressInput {
  cep: string;
  number: string;
  complement: string;
  street?: string;
  neighborhood?: string;
  city?: string;
}

const MINIMUM_ORDER = 35;
const PAOBOT_SCREENS: Step[] = ["catalog", "checkout", "tracking"];

const isEmailValid = (value: string) => /\S+@\S+\.\S+/.test(value);

const Index = () => {
  const [email, setEmail] = useState("");
  const [step, setStep] = useState<Step>("email");
  const [verificationMethod, setVerificationMethod] = useState<VerificationMethod>("email");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [userAddress, setUserAddress] = useState<Address>({
    cep: "",
    street: "",
    number: "",
    complement: "",
    neighborhood: "",
    city: "",
  });

  const userName = useMemo(() => email.split("@")[0] || "Cliente", [email]);

  const cartTotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart]
  );

  const showPaoBot = useMemo(() => PAOBOT_SCREENS.includes(step), [step]);

  const handleEmailSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (isEmailValid(email)) {
        setStep("verification-method");
        return;
      }
      toast.error("Por favor, digite um e-mail válido");
    },
    [email]
  );

  const handleSelectMethod = useCallback((method: VerificationMethod) => {
    setVerificationMethod(method);
    setStep("otp");
    toast.success(
      `Código enviado por ${method === "sms" ? "SMS" : method === "whatsapp" ? "WhatsApp" : "e-mail"}`
    );
  }, []);

  const handleVerifyCode = useCallback((code: string) => {
    // Simulating verification - in production, validate with backend
    if (code.length === 6) {
      toast.success("Código verificado com sucesso!");
      setStep("address");
    } else {
      toast.error("Código inválido. Tente novamente.");
    }
  }, []);

  const handleResendCode = useCallback(() => {
    toast.success("Novo código enviado!");
  }, []);

  const handleConfirmAddress = useCallback((address: AddressInput) => {
    setUserAddress({
      cep: address.cep,
      street: address.street || "Rua das Flores",
      number: address.number,
      complement: address.complement,
      neighborhood: address.neighborhood || "Centro",
      city: address.city || "São Paulo",
    });
    toast.success("Endereço confirmado! Bem-vindo ao Café Delivery!");
    setStep("home");
  }, []);

  const goBack = useCallback(() => {
    switch (step) {
      case "verification-method":
        setStep("email");
        break;
      case "otp":
        setStep("verification-method");
        break;
      case "address":
        setStep("otp");
        break;
      case "catalog":
        setStep("home");
        break;
      case "checkout":
        setStep("catalog");
        break;
      default:
        setStep("email");
    }
  }, [step]);

  const handleClose = useCallback(() => {
    setStep("email");
    setEmail("");
  }, []);

  const handleHomeNavigate = useCallback(
    (screen: "catalog" | "search" | "coupons" | "orders" | "profile") => {
      if (screen === "catalog") {
        setStep("catalog");
      } else {
        toast.info("Em breve!");
      }
    },
    []
  );

  const handleCheckout = useCallback(() => {
    setStep("checkout");
  }, []);

  const handleConfirmOrder = useCallback(() => {
    toast.success("Pedido confirmado!");
    setStep("tracking");
  }, []);

  const handleOrderComplete = useCallback(() => {
    setCart([]);
    setStep("home");
    toast.success("Obrigado pela avaliação!");
  }, []);

  // Render full-screen components
  if (step === "home") {
    return (
      <>
        <HomeScreen userName={userName} onNavigate={handleHomeNavigate} />
        {showPaoBot && (
          <PaoBot cartTotal={cartTotal} minimumOrder={MINIMUM_ORDER} currentScreen="home" />
        )}
      </>
    );
  }

  if (step === "catalog") {
    return (
      <>
        <CatalogScreen
          cart={cart}
          onUpdateCart={setCart}
          onCheckout={handleCheckout}
          onBack={() => setStep("home")}
        />
        {showPaoBot && (
          <PaoBot cartTotal={cartTotal} minimumOrder={MINIMUM_ORDER} currentScreen="catalog" />
        )}
      </>
    );
  }

  if (step === "checkout") {
    return (
      <>
        <CheckoutScreen
          cart={cart}
          address={userAddress}
          onConfirm={handleConfirmOrder}
          onBack={() => setStep("catalog")}
        />
        {showPaoBot && (
          <PaoBot cartTotal={cartTotal} minimumOrder={MINIMUM_ORDER} currentScreen="checkout" />
        )}
      </>
    );
  }

  if (step === "tracking") {
    return (
      <>
        <TrackingScreen onComplete={handleOrderComplete} />
        {showPaoBot && (
          <PaoBot cartTotal={cartTotal} minimumOrder={MINIMUM_ORDER} currentScreen="tracking" />
        )}
      </>
    );
  }

  return (
    <div className="min-h-screen bg-background relative overflow-hidden">
      {/* Close button */}
      <button
        onClick={handleClose}
        className="absolute top-4 right-4 z-50 p-2 hover:bg-yellow-dark/20 rounded-full transition-colors"
        aria-label="Fechar"
      >
        <X className="w-8 h-8 text-foreground" strokeWidth={3} />
      </button>

      {/* Floating products - only show on email step */}
      {step === "email" && (
        <div className="absolute inset-0 pointer-events-none">
          <img
            src={breadImage}
            alt="Pão francês"
            className="absolute top-16 left-4 w-24 h-24 md:w-32 md:h-32 object-contain animate-float-1 drop-shadow-lg"
          />
          <img
            src={milkImage}
            alt="Leite"
            className="absolute top-20 right-8 w-20 h-20 md:w-28 md:h-28 object-contain animate-float-2 drop-shadow-lg"
          />
          <img
            src={juiceImage}
            alt="Suco de laranja"
            className="absolute top-1/3 left-2 w-20 h-20 md:w-28 md:h-28 object-contain animate-float-3 drop-shadow-lg"
          />
          <img
            src={mortadellaImage}
            alt="Mortadela"
            className="absolute top-1/4 right-4 w-20 h-20 md:w-28 md:h-28 object-contain animate-float-4 drop-shadow-lg"
          />
          <img
            src={breadImage}
            alt="Pão"
            className="absolute bottom-48 left-8 w-16 h-16 md:w-24 md:h-24 object-contain animate-float-2 drop-shadow-lg rotate-45"
          />
          <img
            src={milkImage}
            alt="Leite"
            className="absolute bottom-56 right-6 w-16 h-16 md:w-20 md:h-20 object-contain animate-float-1 drop-shadow-lg"
          />
        </div>
      )}

      {/* Main content */}
      <div className="relative z-10 flex flex-col items-center justify-start min-h-screen px-4 pt-8 pb-6">
        {step === "email" && (
          <>
            {/* Hero text */}
            <div className="text-center mb-4 mt-4">
              <h1 className="text-3xl md:text-5xl lg:text-6xl font-black text-foreground leading-tight text-shadow-bold tracking-tight">
                CAFÉ DA MANHÃ
                <br />
                FRESCO EM ATÉ
                <br />
                <span className="text-4xl md:text-6xl lg:text-7xl">30 MIN</span>
              </h1>
            </div>

            {/* Subtitle */}
            <p className="text-base md:text-lg text-foreground/80 font-semibold mb-6 text-center max-w-md">
              Entrega grátis na primeira compra acima de R$ 35
            </p>

            {/* Mascot */}
            <div className="relative mb-6 animate-bounce-slow">
              <img
                alt="Mascote do delivery"
                className="w-48 h-60 md:w-64 md:h-80 lg:w-72 lg:h-96 object-contain animate-pulse-glow"
                src="/lovable-uploads/20ca7e25-8daf-41ac-954d-0215ef7e2ebe.png"
              />
            </div>

            {/* Sign up form */}
            <div className="w-full max-w-md px-4 space-y-4">
              <div className="text-center">
                <p className="text-foreground font-bold text-lg mb-3">Entre ou cadastre-se</p>
              </div>

              <form onSubmit={handleEmailSubmit} className="space-y-4">
                <div className="relative">
                  <input
                    type="email"
                    placeholder="Digite seu e-mail"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-5 py-4 rounded-2xl bg-input text-foreground placeholder:text-muted-foreground text-base font-medium border-2 border-border focus:border-yellow-dark focus:outline-none focus:ring-2 focus:ring-yellow-dark/30 transition-all shadow-lg"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-4 px-6 rounded-2xl bg-gray-button hover:bg-gray-button-hover text-secondary-foreground font-bold text-lg transition-all duration-200 shadow-lg hover:shadow-xl active:scale-[0.98]"
                >
                  Continuar com e-mail
                </button>
              </form>
            </div>
          </>
        )}

        {step === "verification-method" && (
          <VerificationMethodScreen email={email} onSelectMethod={handleSelectMethod} onBack={goBack} />
        )}

        {step === "otp" && (
          <OTPScreen
            method={verificationMethod}
            onVerify={handleVerifyCode}
            onBack={goBack}
            onResend={handleResendCode}
          />
        )}

        {step === "address" && <AddressScreen onConfirm={handleConfirmAddress} onBack={goBack} />}
      </div>
    </div>
  );
};

export default Index;
