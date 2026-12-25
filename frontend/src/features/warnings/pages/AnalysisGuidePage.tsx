/**
 * Hướng dẫn tự chạy analyzer trên máy người dùng rồi nạp kết quả lên.
 *
 * Trên VPS, Docker sandbox luôn tắt (mount socket = quyền root trên máy chủ, mà ai cũng tự đăng ký
 * được — docs/deploy-vps.md), nên đây là đường DUY NHẤT để phân tích mã mới. Nội dung tĩnh, không
 * gọi API.
 *
 * Đoạn `pom.xml` chép từ `case-study/vulnshop/pom.xml` — cấu hình đã cho đúng số liệu trong
 * `expected-analysis.json`. Sửa bên đó thì sửa cả ở đây.
 */

import { PageHeader } from '@/shared/ui/PageHeader';
import { CARD, SECTION_LABEL } from '@/shared/ui/styles';

import type { ReactNode } from 'react';

const POM_PLUGINS = `<build>
  <plugins>
    <!-- Test hỏng không được dừng build: JaCoCo cần chạy tiếp để sinh báo cáo độ phủ -->
    <plugin>
      <groupId>org.apache.maven.plugins</groupId>
      <artifactId>maven-surefire-plugin</artifactId>
      <configuration>
        <testFailureIgnore>true</testFailureIgnore>
      </configuration>
    </plugin>

    <plugin>
      <groupId>org.jacoco</groupId>
      <artifactId>jacoco-maven-plugin</artifactId>
      <version>0.8.12</version>
      <executions>
        <execution>
          <goals>
            <goal>prepare-agent</goal>
          </goals>
        </execution>
        <execution>
          <id>report</id>
          <phase>test</phase>
          <goals>
            <goal>report</goal>
          </goals>
        </execution>
      </executions>
    </plugin>

    <plugin>
      <groupId>com.github.spotbugs</groupId>
      <artifactId>spotbugs-maven-plugin</artifactId>
      <version>4.9.3.0</version>
      <configuration>
        <effort>Max</effort>
        <threshold>Low</threshold>
        <xmlOutput>true</xmlOutput>
        <!-- find-sec-bugs PHẢI nằm ở đây, KHÔNG phải trong <dependencies> của plugin -->
        <plugins>
          <plugin>
            <groupId>com.h3xstream.findsecbugs</groupId>
            <artifactId>findsecbugs-plugin</artifactId>
            <version>1.13.0</version>
          </plugin>
        </plugins>
      </configuration>
    </plugin>
  </plugins>
</build>`;

const MAVEN_COMMANDS = `mvn clean test
mvn spotbugs:spotbugs`;

const SEMGREP_COMMANDS = `# Đã cài Semgrep (pip install semgrep):
semgrep scan --config p/java --sarif --output semgrep.sarif

# Hoặc chạy bằng Docker, không cần cài:
docker run --rm -v "$PWD:/src" semgrep/semgrep semgrep scan --config p/java --sarif --output semgrep.sarif`;

const OUTPUT_FILES: { tool: string; path: string; evidence: string }[] = [
  { tool: 'SpotBugs', path: 'target/spotbugsXml.xml', evidence: 'Cảnh báo tĩnh' },
  { tool: 'Semgrep', path: 'semgrep.sarif', evidence: 'Cảnh báo tĩnh' },
  {
    tool: 'Surefire',
    path: 'target/surefire-reports/TEST-*.xml (hoặc zip cả thư mục)',
    evidence: 'Kết quả test, test hỏng, stack trace',
  },
  { tool: 'JaCoCo', path: 'target/site/jacoco/jacoco.xml', evidence: 'Độ phủ mã' },
];

export function AnalysisGuidePage() {
  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        back={{ to: '/projects', label: 'Về danh sách dự án' }}
        title="Tự tạo kết quả phân tích"
        description='Chạy các công cụ phân tích trên máy của bạn, rồi nạp file kết quả vào snapshot bằng nút "Nạp kết quả phân tích".'
      />

      <GuideSection title="1. Yêu cầu">
        <ul className="m-0 flex flex-col gap-1.5 pl-5">
          <li>
            Dự án Java dùng Maven, một module (<code>pom.xml</code> ở thư mục gốc).
          </li>
          <li>
            <strong>JDK 21.</strong> Với JDK mới hơn, SpotBugs có thể trả về 0 cảnh báo mà vẫn báo
            chạy thành công.
          </li>
          <li>
            Mã nguồn đã upload lên dự án phải là <strong>đúng phiên bản</strong> bạn phân tích. Lệch
            phiên bản thì cảnh báo vẫn hiện nhưng không mở được đúng dòng mã và thiếu liên kết bằng
            chứng.
          </li>
        </ul>
      </GuideSection>

      <GuideSection title="2. Thêm plugin vào pom.xml">
        <p className="m-0">
          Gộp khối dưới đây vào <code>pom.xml</code> của dự án. Nếu đã có <code>&lt;build&gt;</code>{' '}
          thì chỉ thêm ba <code>&lt;plugin&gt;</code> vào <code>&lt;plugins&gt;</code> sẵn có.
        </p>
        <CodeBlock label="Cấu hình plugin cho pom.xml">{POM_PLUGINS}</CodeBlock>
        <p className="text-ink-muted m-0">
          Đặt find-sec-bugs trong <code>&lt;dependencies&gt;</code> của plugin thì SpotBugs không
          nạp nó: lệnh vẫn chạy xong nhưng mất toàn bộ cảnh báo bảo mật.
        </p>
      </GuideSection>

      <GuideSection title="3. Chạy phân tích">
        <p className="m-0">
          Mở terminal ở <strong>thư mục gốc</strong> của dự án (chỗ có <code>pom.xml</code>), để
          đường dẫn trong kết quả khớp với cây file đã upload.
        </p>
        <CodeBlock label="Lệnh Maven">{MAVEN_COMMANDS}</CodeBlock>
        <p className="m-0">
          Có test hỏng là bình thường: kết quả test hỏng cũng là bằng chứng. Tiếp theo chạy Semgrep:
        </p>
        <CodeBlock label="Lệnh Semgrep">{SEMGREP_COMMANDS}</CodeBlock>
      </GuideSection>

      <GuideSection title="4. Nạp file kết quả">
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-sm">
            <thead>
              <tr className="border-border border-b">
                <th className="text-ink-muted py-2 pr-3 text-left text-xs font-medium">Công cụ</th>
                <th className="text-ink-muted py-2 pr-3 text-left text-xs font-medium">File</th>
                <th className="text-ink-muted py-2 text-left text-xs font-medium">Cho Agent</th>
              </tr>
            </thead>
            <tbody>
              {OUTPUT_FILES.map((file) => (
                <tr key={file.tool} className="border-border/60 border-b last:border-b-0">
                  <td className="py-1.5 pr-3 font-medium">{file.tool}</td>
                  <td className="py-1.5 pr-3 font-mono text-xs">{file.path}</td>
                  <td className="text-ink-muted py-1.5">{file.evidence}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="m-0">
          Mở snapshot của dự án, bấm <strong>Nạp kết quả phân tích</strong>, rồi kéo thả các file
          trên vào (chọn nhiều lần được, để gom file từ nhiều thư mục). Hệ thống nhận dạng file theo
          nội dung, không theo tên. Thiếu một loại file vẫn nạp được, nhưng Agent mất nguồn bằng
          chứng tương ứng.
        </p>
      </GuideSection>

      <GuideSection title="Khác với phân tích tự động trên máy chủ">
        <p className="m-0">
          Kết quả tự tạo không có độ phủ riêng của từng test, nên test được liên kết với cảnh báo
          theo tên lớp và kém chính xác hơn. Bộ luật <code>p/java</code> của Semgrep cũng có thể
          khác đôi chút so với bộ luật máy chủ dùng.
        </p>
      </GuideSection>
    </div>
  );
}

function GuideSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className={`${CARD} flex flex-col gap-3 p-4 text-sm`}>
      <h2 className={`${SECTION_LABEL} m-0`}>{title}</h2>
      {children}
    </section>
  );
}

function CodeBlock({ label, children }: { label: string; children: string }) {
  return (
    <pre
      aria-label={label}
      className="border-border bg-surface-muted m-0 overflow-x-auto rounded-lg border p-3 font-mono text-xs leading-relaxed"
    >
      <code>{children}</code>
    </pre>
  );
}
