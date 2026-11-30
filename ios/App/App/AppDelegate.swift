import UIKit
import Capacitor
import AVFoundation
import Speech

@UIApplicationMain
class AppDelegate: UIResponder, UIApplicationDelegate {

    var window: UIWindow?
    private let audioSessionQueue = DispatchQueue(label: "com.raitramitra.agriaid.audiosession", qos: .userInitiated)

    func application(_ application: UIApplication, didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
        // Configure audio session to enable microphone recording and speaker playback
        configureAudioSession()
        return true
    }

    private func configureAudioSession() {
        let session = AVAudioSession.sharedInstance()
        audioSessionQueue.async {
            do {
                try session.setCategory(
                    .playAndRecord,
                    mode: .default,
                    options: [.defaultToSpeaker, .allowBluetoothHFP, .allowBluetoothA2DP]
                )
            } catch {
                print("Failed to configure AVAudioSession category: \(error)")
            }
            self.activateAudioSession(session)
        }

        // Request microphone recording permission at launch (matching Android runtime check)
        if #available(iOS 17.0, *) {
            AVAudioApplication.requestRecordPermission { granted in
                print("iOS Microphone recording permission granted: \(granted)")
            }
        } else {
            session.requestRecordPermission { granted in
                print("iOS Microphone recording permission granted: \(granted)")
            }
        }

        // Request speech recognition authorization
        SFSpeechRecognizer.requestAuthorization { authStatus in
            print("iOS Speech recognition authorized: \(authStatus == .authorized)")
        }
    }

    private func activateAudioSession(_ session: AVAudioSession = AVAudioSession.sharedInstance()) {
        if #available(iOS 27.0, *) {
            session.activate(options: []) { activated, error in
                if let error {
                    print("Failed to activate AVAudioSession: \(error)")
                } else if !activated {
                    print("AVAudioSession activation returned false")
                }
            }
        } else {
            audioSessionQueue.async {
                do {
                    try session.setActive(true, options: .notifyOthersOnDeactivation)
                } catch {
                    print("Failed to activate AVAudioSession: \(error)")
                }
            }
        }
    }

    func applicationWillResignActive(_ application: UIApplication) {
        // Sent when the application is about to move from active to inactive state. This can occur for certain types of temporary interruptions (such as an incoming phone call or SMS message) or when the user quits the application and it begins the transition to the background state.
        // Use this method to pause ongoing tasks, disable timers, and invalidate graphics rendering callbacks. Games should use this method to pause the game.
    }

    func applicationDidEnterBackground(_ application: UIApplication) {
        // Use this method to release shared resources, save user data, invalidate timers, and store enough application state information to restore your application to its current state in case it is terminated later.
        // If your application supports background execution, this method is called instead of applicationWillTerminate: when the user quits.
    }

    func applicationWillEnterForeground(_ application: UIApplication) {
        // Called as part of the transition from the background to the active state; here you can undo many of the changes made on entering the background.
    }

    func applicationDidBecomeActive(_ application: UIApplication) {
        // Reactivate audio session when returning to foreground
        activateAudioSession()
    }

    func applicationWillTerminate(_ application: UIApplication) {
        // Called when the application is about to terminate. Save data if appropriate. See also applicationDidEnterBackground:.
    }

    func application(_ application: UIApplication,
                     configurationForConnecting connectingSceneSession: UISceneSession,
                     options: UIScene.ConnectionOptions) -> UISceneConfiguration {
        let config = UISceneConfiguration(name: "Default Configuration",
                                          sessionRole: connectingSceneSession.role)
        config.delegateClass = SceneDelegate.self
        return config
    }

    func application(_ app: UIApplication, open url: URL, options: [UIApplication.OpenURLOptionsKey: Any] = [:]) -> Bool {
        return ApplicationDelegateProxy.shared.application(app, open: url, options: options)
    }

    func application(_ application: UIApplication, continue userActivity: NSUserActivity, restorationHandler: @escaping ([UIUserActivityRestoring]?) -> Void) -> Bool {
        return ApplicationDelegateProxy.shared.application(application, continue: userActivity, restorationHandler: restorationHandler)
    }
}
