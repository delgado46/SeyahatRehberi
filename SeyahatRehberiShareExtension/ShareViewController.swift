import UIKit
import UniformTypeIdentifiers

/// iOS Share Extension: Paylaş menüsünden gelen ekran görüntüsünü App Group içine yazar
/// ve ana uygulamayı `seyahatrehberi://translate-image` deep linki ile açar.
final class ShareViewController: UIViewController {
    private let statusLabel = UILabel()
    private let spinner = UIActivityIndicatorView(style: .medium)

    override func viewDidLoad() {
        super.viewDidLoad()
        setupUI()
        processIncomingSharedImage()
    }

    private func setupUI() {
        view.backgroundColor = UIColor.systemBackground.withAlphaComponent(0.95)

        let card = UIView()
        card.backgroundColor = .secondarySystemBackground
        card.layer.cornerRadius = 18
        card.translatesAutoresizingMaskIntoConstraints = false

        statusLabel.text = "Ekran görüntüsü Seyahat Rehberi'ne aktarılıyor..."
        statusLabel.font = .preferredFont(forTextStyle: .subheadline)
        statusLabel.textAlignment = .center
        statusLabel.numberOfLines = 0

        spinner.startAnimating()

        let stack = UIStackView(arrangedSubviews: [spinner, statusLabel])
        stack.axis = .vertical
        stack.alignment = .center
        stack.spacing = 14
        stack.translatesAutoresizingMaskIntoConstraints = false

        card.addSubview(stack)
        view.addSubview(card)

        NSLayoutConstraint.activate([
            card.centerXAnchor.constraint(equalTo: view.centerXAnchor),
            card.centerYAnchor.constraint(equalTo: view.centerYAnchor),
            card.leadingAnchor.constraint(greaterThanOrEqualTo: view.leadingAnchor, constant: 32),
            card.trailingAnchor.constraint(lessThanOrEqualTo: view.trailingAnchor, constant: -32),
            stack.topAnchor.constraint(equalTo: card.topAnchor, constant: 24),
            stack.bottomAnchor.constraint(equalTo: card.bottomAnchor, constant: -24),
            stack.leadingAnchor.constraint(equalTo: card.leadingAnchor, constant: 24),
            stack.trailingAnchor.constraint(equalTo: card.trailingAnchor, constant: -24)
        ])
    }

    private func processIncomingSharedImage() {
        guard let extensionItems = extensionContext?.inputItems as? [NSExtensionItem] else {
            finishWithError("Paylaşılan görsel bulunamadı.")
            return
        }

        for item in extensionItems {
            guard let attachments = item.attachments else { continue }
            for provider in attachments {
                if provider.hasItemConformingToTypeIdentifier(UTType.image.identifier) {
                    provider.loadItem(forTypeIdentifier: UTType.image.identifier, options: nil) { [weak self] dataItem, error in
                        DispatchQueue.main.async {
                            if let error {
                                self?.finishWithError("Görsel okunamadı: \(error.localizedDescription)")
                                return
                            }
                            self?.handleLoadedImageItem(dataItem)
                        }
                    }
                    return
                }
            }
        }

        finishWithError("Desteklenen bir görsel bulunamadı.")
    }

    private func handleLoadedImageItem(_ dataItem: NSSecureCoding?) {
        var resolvedImage: UIImage?

        if let image = dataItem as? UIImage {
            resolvedImage = image
        } else if let url = dataItem as? URL, let data = try? Data(contentsOf: url) {
            resolvedImage = UIImage(data: data)
        } else if let data = dataItem as? Data {
            resolvedImage = UIImage(data: data)
        }

        guard let image = resolvedImage,
              let jpegData = image.jpegData(compressionQuality: 0.9),
              let destinationURL = AppGroupConstants.pendingScreenshotURL else {
            finishWithError("Görsel ortak alana kaydedilemedi. App Group yapılandırmasını kontrol edin.")
            return
        }

        do {
            try jpegData.write(to: destinationURL, options: .atomic)
            UserDefaults(suiteName: AppGroupConstants.suiteName)?
                .set(Date().timeIntervalSince1970, forKey: AppGroupConstants.pendingScreenshotTimestampKey)

            openMainAppForTranslation()
        } catch {
            finishWithError("Dosya yazma hatası: \(error.localizedDescription)")
        }
    }

    private func openMainAppForTranslation() {
        guard let url = URL(string: AppGroupConstants.translateImageDeepLink) else {
            extensionContext?.completeRequest(returningItems: nil)
            return
        }

        // iOS 17 Share Extension içinden ana uygulamayı deep link ile tetikle
        var responder: UIResponder? = self
        while let current = responder {
            if let application = current as? UIApplication {
                application.open(url, options: [:], completionHandler: nil)
                break
            }
            responder = current.next
        }

        extensionContext?.completeRequest(returningItems: nil)
    }

    private func finishWithError(_ message: String) {
        spinner.stopAnimating()
        statusLabel.text = message
        DispatchQueue.main.asyncAfter(deadline: .now() + 1.4) { [weak self] in
            self?.extensionContext?.cancelRequest(
                withError: NSError(domain: "SeyahatRehberiShare", code: -1, userInfo: [NSLocalizedDescriptionKey: message])
            )
        }
    }
}
