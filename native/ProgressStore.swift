import Foundation

final class ProgressStore {
    static let maxBytes = 1_048_576
    let directory: URL
    var file: URL { directory.appendingPathComponent("progress.json") }
    private(set) var loadError: String?

    init(directory: URL) { self.directory = directory }

    func load() -> Any? {
        guard FileManager.default.fileExists(atPath: file.path) else { return nil }
        do {
            let data = try Data(contentsOf: file)
            guard data.count <= Self.maxBytes else { throw failure("Progress exceeds 1 MB.") }
            let state = try JSONSerialization.jsonObject(with: data)
            guard state is [String: Any] else { throw failure("Progress must be a JSON object.") }
            return state
        } catch {
            loadError = "Could not load progress: \(error.localizedDescription)"
            return nil
        }
    }

    func save(_ state: [String: Any], preserveOriginal: Bool = false) throws {
        let data = try JSONSerialization.data(withJSONObject: state, options: [.sortedKeys])
        guard data.count <= Self.maxBytes else { throw failure("Progress exceeds 1 MB.") }
        try FileManager.default.createDirectory(at: directory, withIntermediateDirectories: true)
        if (loadError != nil || preserveOriginal), FileManager.default.fileExists(atPath: file.path) {
            let original = try Data(contentsOf: file)
            let prefix = loadError != nil ? "progress.corrupt-" : "progress.preserved-"
            let backup = directory.appendingPathComponent("\(prefix)\(UUID().uuidString).json")
            try original.write(to: backup, options: .withoutOverwriting)
            guard try Data(contentsOf: backup) == original else { throw failure("Corrupt progress backup verification failed. Original was not changed.") }
            loadError = nil
        }
        try data.write(to: file, options: .atomic)
        guard try Data(contentsOf: file) == data else { throw failure("Progress verification failed.") }
    }

    func failure(_ message: String) -> NSError {
        NSError(domain: "MorningReasoning", code: 1, userInfo: [NSLocalizedDescriptionKey: message])
    }
}
