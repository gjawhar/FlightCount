"""Turns Wingman's assistant on through the real Ethos settings form, then screenshots
the Report home (QA, FrSky ethos-tools test framework, OCR-driven).

Copied into ethos-tools/simulation/tests/ by qa/sim/run_sim.sh and run against the
simulator it already serves:  python3 tests/run_tests.py --port 8765 wingman_assistant
Every step prints the texts it read, so a failure shows where the path broke.
"""
from ethos_test import EthosBaseTest

OPEN_WORDS = ("Configure widget", "Configure", "Widget settings", "Settings", "Edit widget")


class WingmanAssistant(EthosBaseTest):
    TITLE = "Wingman assistant on, Report home"

    def steps(self):
        return [self.home, self.open_settings, self.assistant_on, self.report_home]

    def said(self, where):
        texts = [t.text for t in self.read_screen()]
        print("QA OCR %s: %s" % (where, " | ".join(texts)[:600]))
        return texts

    def home(self):
        """Home screen with the widget"""
        self.reset_backlight_timer()
        self.screenshot("ocr-01-home")
        self.said("home")

    def open_settings(self):
        """Open the widget's settings (long press on the widget, then its menu)"""
        w, h = self.display[0] or 800, self.display[1] or 480
        self.touch(w // 2, h // 2, ms=1200)
        self.wait(1)
        self.screenshot("ocr-02-long-press")
        texts = self.said("after long press")
        for word in OPEN_WORDS:
            if any(word.lower() in t.lower() for t in texts):
                self.touch_text(word)
                self.wait(1.5)
                break
        self.screenshot("ocr-03-settings")
        texts = self.said("settings")
        if not any("trigger" in t.lower() or "wingman" in t.lower() for t in texts):
            self.fail("settings form not reached")

    def assistant_on(self):
        """Wingman assistant: ON"""
        self.scroll_to_text("Wingman assistant", max_scrolls=12)
        self.screenshot("ocr-04-assistant-row")
        self.set_toggle("Wingman assistant", True)
        self.wait(1)
        self.screenshot("ocr-05-assistant-on")
        self.said("assistant on")

    def report_home(self):
        """Back to the home screen: the Report"""
        self.back()
        self.wait(3)
        self.reset_backlight_timer()
        self.screenshot("ocr-06-report-home")
        self.said("report home")
