pipeline {
  agent any

  options {
    disableConcurrentBuilds()
    timestamps()
  }

  environment {
    VAULT_ADDR = credentials('trycore-vault-addr')
    CI = 'true'
  }

  stages {
    stage('Load Secrets from Vault') {
      steps {
        withVault(
          configuration: [
            vaultUrl: "${env.VAULT_ADDR}",
            vaultCredentialId: 'trycore-vault-approle'
          ],
          vaultSecrets: [
            [
              path: 'secret/data/trycore-evm',
              engineVersion: 2,
              secretValues: [
                [envVar: 'MONGODB_URI', vaultKey: 'MONGODB_URI'],
                [envVar: 'EVM_SERVICE_HOST', vaultKey: 'EVM_SERVICE_HOST'],
                [envVar: 'EVM_SERVICE_PORT', vaultKey: 'EVM_SERVICE_PORT'],
                [envVar: 'CORS_ORIGIN', vaultKey: 'CORS_ORIGIN']
              ]
            ]
          ]
        ) {
          sh 'echo "Vault secrets loaded into masked environment variables."'
        }
      }
    }

    stage('Backend: Lint, Unit & Integration Tests') {
      steps {
        dir('backend') {
          sh '''
            npm ci
            npm run lint
            npm run test:cov
            npm run test:e2e
            npm run build
          '''
        }
      }
    }

    stage('Frontend: Lint, Typecheck, Tests & Bundle') {
      steps {
        dir('frontend') {
          sh '''
            npm ci
            npm run lint
            npm run typecheck
            npm run test:cov
            npm run build:web
          '''
        }
      }
    }

    stage('Docker: Validate Compose & Build Images') {
      steps {
        sh '''
          docker compose config --quiet
          docker compose build evm-service api-gateway frontend
        '''
      }
    }
  }

  post {
    always {
      cleanWs()
    }
  }
}
