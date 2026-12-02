import importlib.util, json, re, tempfile, unittest
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
spec = importlib.util.spec_from_file_location("irc", RAIZ / "scripts" / "importar-repuestos-catalogo.py")
irc = importlib.util.module_from_spec(spec); spec.loader.exec_module(irc)

F = lambda tipo, cm, ref, sub, pag, cant, zona="Subgrupo de: Zona A", nota="", montado="": {
    "Tipo": tipo, "Codigo Marchesini": cm, "Referencia comercial probable": ref, "Subconjunto": sub, "Pagina PDF": str(pag),
    "Cantidad en el plano": str(cant), "Montado en": montado, "Nota": nota, "Zona de la maquina": zona}
MAESTRO = [["111", "RODAMIENTO DE BOLA REF 6007 ZZ"], ["222", "RODAMIENTO DE BOLA REF 6008ZZ"], ["223", "RODAMIENTO DE BOLA REF 6008"],
           ["333", "COJINETE TULLINI NKIS50 INA P/N C280006082"], ["444", "SEGUIDOR DE LEVA KR30-PP"], ["555", "CORREA DENTADA 6007"]]
EXIST = [{"name": "Cojinete NKIS50", "cod": "333", "reference": "INA NKIS50 · Marchesini C280006082 · págs. 79 y 123"}]


class Catalogo(unittest.TestCase):
    def construir(self, filas):
        return irc.construir(filas, EXIST, MAESTRO)

    def test_no_repite_lo_que_ya_esta_en_la_ficha(self):
        partes, ya, *_ = self.construir([F("Rodamiento", "C280006082", "608", "S1", 79, 4), F("Rodamiento", "C280060072", "6007", "S2", 31, 2)])
        self.assertEqual(len(partes), 1); self.assertEqual(len(ya), 1)
        self.assertEqual(ya[0]["codigoMarchesini"], "C280006082")

    def test_el_mismo_codigo_en_otro_subconjunto_es_otra_fila(self):
        partes, ya, *_ = self.construir([F("Rodamiento", "C1", "6007", "S1", 10, 1), F("Rodamiento", "C1", "6007", "S2", 20, 2), F("Rodamiento", "C1", "6007", "S1", 10, 1)])
        self.assertEqual((len(partes), len(ya)), (2, 1)); self.assertEqual(ya[0]["motivo"], "repetida en el CSV")

    def test_cantidad_y_referencia_son_por_plano_y_probables(self):
        p = self.construir([F("Rodamiento", "C1", "6007", "S1", 10, 15, nota="Sobre espárragos", montado="M1")])[0][0]
        self.assertEqual((p["cantidadPorPlano"], p["cantidadEs"], p["refComercialConfirmada"]), (15, "por plano de subconjunto", False))
        self.assertIn("por confirmar", p["reference"]); self.assertIn("no es el total de la máquina", p["reference"])
        self.assertNotIn("qty", p)                                   # no se pone como cantidad de la máquina
        self.assertEqual((p["system"], p["type"], p["pagina"], p["montadoEn"]), ("Zona A", "Rodamiento", 10, "M1"))

    def test_codigo_de_almacen_solo_si_el_candidato_es_unico(self):
        partes, ya, con_cod, ambiguos, sin_cod = self.construir([
            F("Rodamiento", "C1", "6007", "S1", 1, 1),                 # un único candidato (6007) -> probable
            F("Rodamiento", "C2", "6008", "S2", 2, 1),                 # dos candidatos -> no se escoge
            F("Rodamiento", "C3", "3303", "S3", 3, 1),                 # ninguno -> sin código
            F("Seguidor de leva", "C4", "KR 30 (con espárrago)", "S4", 4, 1)])
        por = {p["marchesini"]: p for p in partes}
        self.assertEqual((por["C1"]["cod"], por["C1"]["codAlmacenOrigen"]), ("111", "referencia comercial (probable)"))
        self.assertEqual(por["C4"]["cod"], "444")
        self.assertNotIn("cod", por["C2"]); self.assertNotIn("cod", por["C3"])
        self.assertEqual([c[0] for c in ambiguos[0]["candidatos"]], ["222", "223"])
        self.assertEqual(sin_cod[0]["marchesini"], "C3")
        self.assertEqual(len(con_cod), 2)
        self.assertNotIn("555", [c[0] for x in ambiguos for c in x["candidatos"]])   # una correa «6007» no es un rodamiento

    def test_lee_la_ficha_real_y_el_csv_de_ejemplo_no_trae_serie(self):
        ex = irc.existentes_en_ficha(RAIZ / "assets" / "js" / "machines-data.js", "eq-125334003")
        self.assertGreaterEqual(len(ex), 19)
        self.assertTrue(any("C280006082" in e["reference"] for e in ex))
        txt = (RAIZ / "assets" / "js" / "repuestos-catalogo.js").read_text(encoding="utf-8") + (RAIZ / "assets" / "data" / "repuestos-125334003-reporte.json").read_text(encoding="utf-8")
        self.assertNotIn("M6210005", txt)                              # no se publica el número de serie
        m = re.search(r"window\.REPUESTOS_CATALOGO = ", txt); cat = json.loads(txt[m.end():txt.index(";\n{")] if ";\n{" in txt else txt[m.end():txt.rindex(";")].split(";\n")[0])
        self.assertEqual(len(cat["eq-125334003"]["partes"]), 40)


if __name__ == "__main__":
    unittest.main()
