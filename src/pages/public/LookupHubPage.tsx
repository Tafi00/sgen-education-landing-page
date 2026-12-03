import { Link } from "react-router-dom";
import { ArrowRight, Compass, Gift, GraduationCap, Lock, MessageSquareText, Orbit, ShieldCheck, UsersRound } from "lucide-react";
import { ButtonLink, ButtonRow } from "../../components/ui/Button";
import { CardGrid, FeatureCard, PageHero } from "../../components/ui/Layout";
import { SectionHeading } from "../../components/ui/SectionHeading";

const TOOLS = [
  {
    title: "Tra cứu Thần số học",
    href: "/tra-cuu/than-so-hoc",
    description:
      "Nhập họ tên, ngày sinh và tên thường dùng để xem báo cáo đầy đủ 20 chỉ số và 4 biểu đồ theo hệ Pythagoras mà SGEN đang áp dụng.",
    action: "Tra cứu ngay",
  },
  {
    title: "Bản đồ cuộc đời từng năm",
    href: "/tra-cuu/ban-do-cuoc-doi",
    description:
      "Chỉ số chuyển đổi Tâm linh – Tinh thần – Thể chất, Bản chất, Năm cá nhân, Đỉnh cao, Giai đoạn và Thử thách cho từng năm từ 0 đến 89 tuổi; xuất file PDF A4 bằng mã.",
    action: "Xem bản đồ",
  },
  {
    title: "Trắc nghiệm DISC",
    href: "/tra-cuu/disc",
    description:
      "Mỗi nhóm gồm các mô tả hành vi, bạn chọn một mô tả giống nhất và một mô tả ít giống nhất để xác định nhóm D, I, S, C nổi trội trong công việc.",
    action: "Làm bài DISC",
  },
  {
    title: "Trắc nghiệm MBTI",
    href: "/tra-cuu/mbti",
    description:
      "Mỗi câu là hai lựa chọn đối lập, kết quả tổng hợp thành mã bốn ký tự theo bốn cặp xu hướng E–I, S–N, T–F, J–P.",
    action: "Làm bài MBTI",
  },
];

const STEPS = ["Chọn công cụ", "Nhập thông tin", "Nhận kết quả", "Lưu & chia sẻ"];

const POLICIES = [
  {
    icon: Gift,
    title: "Miễn phí",
    text: "Tra cứu Thần số học, hai bài trắc nghiệm DISC/MBTI và các công cụ phong thủy đều miễn phí. Bạn không cần tạo tài khoản để xem kết quả cơ bản.",
  },
  {
    icon: Lock,
    title: "Nội dung trả phí",
    text: "Các gói VIP mở khoá phần luận giải chuyên sâu, bản đồ số học dùng trọn đời và buổi tư vấn định hướng cùng chuyên viên SGEN.",
  },
  {
    icon: ShieldCheck,
    title: "Dữ liệu & quyền riêng tư",
    text: "Thông tin chỉ được gửi lên máy chủ khi bạn bấm nút phân tích và đã tích đồng ý. Kết quả lưu tối đa 30 ngày để phục vụ liên kết chia sẻ.",
  },
];

const CTAS = [
  {
    icon: GraduationCap,
    title: "Khóa học định hướng",
    text: "Lộ trình học giúp bạn đọc và vận dụng các chỉ số vào học tập, nghề nghiệp và các mối quan hệ.",
    href: "/khoa-hoc",
    action: "Xem khóa học",
  },
  {
    icon: UsersRound,
    title: "Tư vấn 1:1",
    text: "Trao đổi trực tiếp với chuyên viên SGEN để diễn giải kết quả trong bối cảnh riêng của bạn.",
    href: "/lien-he",
    action: "Liên hệ tư vấn",
  },
  {
    icon: Compass,
    title: "Bộ công cụ phong thủy",
    text: "Luận sim, gieo quẻ Kinh Dịch, Tứ Trụ Bát Tự và xem ngày cho bạn muốn tra cứu thêm.",
    href: "/cong-cu-phong-thuy",
    action: "Khám phá công cụ",
  },
];

/** Trang trung tâm tra cứu: giới thiệu ba công cụ, quy trình bốn bước, chính sách miễn phí/trả phí và CTA liên hệ. */
export function LookupHubPage() {
  return (
    <>
      <PageHero
        eyebrow="Tra cứu &amp; trắc nghiệm"
        eyebrowIcon={Orbit}
        title="Hiểu mình hơn bằng"
        accent="dữ liệu có phương pháp"
        description="SGEN tổng hợp ba công cụ trong một nơi: tra cứu Thần số học từ họ tên và ngày sinh, trắc nghiệm DISC và MBTI theo khung tham chiếu. Mọi kết quả đều kèm phần luận giải dễ hiểu và tuyên bố miễn trừ, giúp bạn có thêm góc nhìn thay vì một lời khuyên tuyệt đối."
        actions={<ButtonRow><ButtonLink variant="primary" to="/tra-cuu/than-so-hoc">
                Bắt đầu tra cứu <ArrowRight aria-hidden="true" />
              </ButtonLink>
              <ButtonLink variant="secondary" to="/lien-he">
                <MessageSquareText aria-hidden="true" /> Cần tư vấn riêng
              </ButtonLink></ButtonRow>}
      />

      <section className="page-light-section">
        <div className="container">
          <SectionHeading eyebrow="Ba công cụ chính" title="Chọn đúng công cụ cho câu hỏi của bạn" description="Mỗi công cụ trả lời một nhóm câu hỏi khác nhau. Bạn có thể làm lần lượt hoặc chỉ chọn phần đang quan tâm." />
          <CardGrid>
            {TOOLS.map((tool) => (
              <FeatureCard
                key={tool.href}
                title={tool.title}
                footer={
                  <Link className="card-link" to={tool.href}>
                    {tool.action} <ArrowRight aria-hidden="true" />
                  </Link>
                }
              >
                <p>{tool.description}</p>
              </FeatureCard>
            ))}
          </CardGrid>
        </div>
      </section>

      <section className="page-dark-section" id="quy-trinh">
        <div className="container">
          <SectionHeading eyebrow="Quy trình bốn bước" title="Minh bạch từ lúc nhập liệu tới khi chia sẻ" description="Bạn luôn biết dữ liệu đi tới đâu và kết quả được lưu trong bao lâu." />
          <div className="lookup-steps">
            {STEPS.map((step, index) => (
              <div className={index === 0 ? "is-active" : ""} key={step}>
                <span>{index + 1}</span>
                <small>{step}</small>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="page-dark-section">
        <div className="container">
          <SectionHeading eyebrow="Miễn phí và nội dung trả phí" title="Rõ ràng ngay từ đầu" description="Phần lớn nội dung nền tảng miễn phí. Các gói trả phí chỉ mở sâu hơn phần luận giải và tư vấn cá nhân." />
          <CardGrid>
            {POLICIES.map((policy) => (
              <FeatureCard key={policy.title} icon={policy.icon} title={policy.title}>
                <p>{policy.text}</p>
              </FeatureCard>
            ))}
          </CardGrid>
        </div>
      </section>

      <section className="page-dark-section">
        <div className="container">
          <SectionHeading eyebrow="Cần người đồng hành?" title="Đọc kết quả là bước đầu, hành động mới là đích" description="Nếu bạn muốn biến các chỉ số thành kế hoạch cụ thể, SGEN có khóa học và buổi tư vấn định hướng phù hợp với từng nhóm tính cách." />
          <CardGrid>
            {CTAS.map((cta) => (
              <FeatureCard
                key={cta.href}
                icon={cta.icon}
                title={cta.title}
                footer={
                  <Link className="card-link" to={cta.href}>
                    {cta.action} <ArrowRight aria-hidden="true" />
                  </Link>
                }
              >
                <p>{cta.text}</p>
              </FeatureCard>
            ))}
          </CardGrid>
        </div>
      </section>
    </>
  );
}
