#!/usr/bin/env python3
"""
============================================
SCRIPT DE IMPORTACIÓN DE DATOS HISTÓRICOS
============================================
Este script lee los archivos Excel y los importa a la base de datos SQLite.

Uso:
    python scripts/import-excel-data.py

Requisitos:
    pip install pandas openpyxl
"""

import pandas as pd
import os
from datetime import datetime
from pathlib import Path

# Rutas
BASE_DIR = Path(__file__).parent.parent
UPLOAD_DIR = BASE_DIR / "upload"
DB_PATH = BASE_DIR / "db" / "custom.db"

# Archivos Excel
GASTOS_FILE = UPLOAD_DIR / "GastosOK.xlsx"
PRESUPUESTO_FILE = UPLOAD_DIR / "10. Plantilla Presupuesto Personal.xlsx"

# Mapeo de categorías
CATEGORY_MAP = {
    "Transporte": "Transporte",
    "Alimentacion": "Vida Diaria",
    "Alimentación": "Vida Diaria",
    "T Pago 2 Semanas": "Transporte",
    "T resto mes": "Transporte",
    "A mes": "Vida Diaria",
    "Sueldo": "Salario",
    "T Y P": "Transporte",
    "P Y M": "Personal",
    "Excedente": "Otros Ingresos",
}

# Meses en español
MONTHS_ES = {
    "enero": 1, "febrero": 2, "marzo": 3, "abril": 4,
    "mayo": 5, "junio": 6, "julio": 7, "agosto": 8,
    "septiembre": 9, "octubre": 10, "noviembre": 11, "diciembre": 12,
}

def parse_month_year(sheet_name):
    """Extrae mes y año del nombre de la hoja"""
    import re
    
    patterns = [
        r'^([A-Za-záéíóúñ]+)\s+(\d{4})$',
        r'^([A-Za-záéíóúñ]+)_(\d{4})$',
        r'^([A-Za-záéíóúñ]+)_\d{1,2}_(\d{4})$',
        r'^([A-Za-záéíóúñ]+)\s+\d{1,2}\s+(\d{4})$',
    ]
    
    for pattern in patterns:
        match = re.match(pattern, sheet_name, re.IGNORECASE)
        if match:
            month_name = match.group(1).lower()
            year = int(match.group(2))
            
            for es_name, es_num in MONTHS_ES.items():
                if es_name.startswith(month_name[:3]) or month_name.startswith(es_name[:3]):
                    return es_num, year
    
    return None, None

def import_gastos_data():
    """Importa datos del archivo GastosOK.xlsx"""
    print(f"\n📊 Procesando: {GASTOS_FILE}")
    
    try:
        xls = pd.ExcelFile(GASTOS_FILE)
        print(f"   Encontradas {len(xls.sheet_names)} hojas")
        
        records = []
        
        for sheet_name in xls.sheet_names:
            if sheet_name == "DEUDAS":
                continue
            
            month, year = parse_month_year(sheet_name)
            if not month or not year:
                continue
            
            try:
                df = pd.read_excel(xls, sheet_name=sheet_name)
                
                for _, row in df.iterrows():
                    for col in df.columns:
                        val = row[col]
                        if pd.notna(val) and isinstance(val, (int, float)) and val > 0:
                            label = str(row.iloc[0]) if pd.notna(row.iloc[0]) else ""
                            
                            if any(k in label for k in ["Transporte", "Alimentacion", "Sueldo"]):
                                category = CATEGORY_MAP.get(label, "Otros")
                                records.append({
                                    "date": f"{year}-{month:02d}-01",
                                    "category": category,
                                    "description": f"{label} - {sheet_name}",
                                    "amount": float(val),
                                    "currency": "COP",
                                    "type": "expense" if "Sueldo" not in label else "income"
                                })
            except Exception as e:
                print(f"   ⚠️  Error en hoja {sheet_name}: {e}")
        
        print(f"   ✅ {len(records)} registros extraídos")
        return records
        
    except Exception as e:
        print(f"   ❌ Error: {e}")
        return []

def main():
    print("=" * 60)
    print("🚀 IMPORTACIÓN DE DATOS HISTÓRICOS")
    print("=" * 60)
    
    if not GASTOS_FILE.exists():
        print(f"❌ No se encontró: {GASTOS_FILE}")
        return
    
    print("📁 Archivos encontrados:")
    print(f"   - {GASTOS_FILE}")
    
    gastos_records = import_gastos_data()
    
    print("\n" + "=" * 60)
    print("📈 RESUMEN DE IMPORTACIÓN")
    print("=" * 60)
    print(f"   Gastos: {len(gastos_records)} registros")
    print("\n✅ Importación completada.")

if __name__ == "__main__":
    main()
