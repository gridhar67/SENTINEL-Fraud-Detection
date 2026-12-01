import pandas as pd
file = "submission_1_0.9471.csv"
df = pd.read_csv(file)
print("DATASET COLUMNS:")
print(df.columns.tolist())
print("\nDATASET SIZE:")
print(df.shape)
print("\nFIRST 5 ROWS:")
print(df.head())
print("\nDATA TYPES:")
print(df.dtypes)
print("\nMISSING VALUES:")
print(df.isnull().sum())