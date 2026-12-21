"""Screenshots of a model's own pages (QA): Outputs, Logic switches, Vars, Timers, Trims,
Flight modes. Copied into ethos-tools/simulation/tests/ by qa/sim/model/model_roundtrip.py.
Best effort: a page that can't be found is reported, not failed."""
from ethos_test import EthosBaseTest

PAGES = [("Outputs", "page-outputs"), ("Logic switches", "page-logic-switches"), ("Vars", "page-vars"),
         ("Timers", "page-timers"), ("Trims", "page-trims"), ("Flight modes", "page-flight-modes")]


class ModelPages(EthosBaseTest):
    TITLE = "Model pages after the round trip"

    def steps(self):
        return [self.pages]

    def pages(self):
        """Each page in the model menu, screenshot and texts"""
        for entry, shot in PAGES:
            try:
                self.open_model_menu(entry)
                self.wait(1.5)
                self.screenshot(shot)
                texts = [t.text for t in self.read_screen()]
                print("QA PAGE %s: %s" % (entry, " | ".join(texts)[:330]))
            except Exception as e:
                print("QA PAGE %s: not reached (%s)" % (entry, str(e)[:120]))
            try:
                self.go_home()
            except Exception:
                pass
